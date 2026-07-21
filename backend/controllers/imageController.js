import { PrismaClient } from '@prisma/client';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

// POST: Upload multiple product images
export const uploadProductImages = async (req, res) => {
  try {
    const { productId } = req.params;
    const files = req.files; // Uploaded files array parsed by Multer

    if (!files || files.length === 0) {
      return res.status(400).json({ message: 'No image files uploaded.' });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { images: true }
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const currentCount = product.images.length;
    // Limit: max 8 images per product
    if (currentCount + files.length > 8) {
      return res.status(400).json({
        message: `Maximum 8 images allowed per product. Currently has ${currentCount}, cannot add ${files.length} more.`
      });
    }

    const uploadedImages = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      let secureUrl = '';

      if (isCloudinaryConfigured) {
        // Upload to Cloudinary from memory buffer
        const base64Image = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
        const uploadResult = await cloudinary.uploader.upload(base64Image, {
          folder: 'boron-trends/products',
          resource_type: 'image'
        });
        secureUrl = uploadResult.secure_url;
      } else {
        // Fallback to local server uploads directory
        const uploadDir = path.join(process.cwd(), 'public/uploads');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filename = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        const localPath = path.join(uploadDir, filename);
        fs.writeFileSync(localPath, file.buffer);

        const port = process.env.PORT || 5000;
        secureUrl = `http://localhost:${port}/uploads/${filename}`;
      }

      // Add record to DB
      const isFirstImage = currentCount === 0 && i === 0;
      const dbImage = await prisma.productImage.create({
        data: {
          productId,
          url: secureUrl,
          isPrimary: isFirstImage,
          displayOrder: currentCount + i
        }
      });
      uploadedImages.push(dbImage);
    }

    return res.status(201).json({
      message: 'Images uploaded successfully.',
      images: uploadedImages
    });
  } catch (error) {
    console.error('Multipart upload error:', error);
    return res.status(500).json({ message: 'Failed to upload product images.' });
  }
};

// DELETE: Remove image from storage and database
export const deleteProductImage = async (req, res) => {
  try {
    const { productId, imageId } = req.params;

    const img = await prisma.productImage.findUnique({
      where: { id: imageId }
    });

    if (!img) {
      return res.status(404).json({ message: 'Image record not found.' });
    }

    // Delete from storage
    if (isCloudinaryConfigured && img.url.includes('cloudinary.com')) {
      // Parse Cloudinary publicId from URL
      // URL format: https://res.cloudinary.com/cloud_name/image/upload/v12345/boron-trends/products/xyz.png
      const parts = img.url.split('/');
      const filenameWithExt = parts[parts.length - 1];
      const filename = filenameWithExt.split('.')[0];
      const publicId = `boron-trends/products/${filename}`;
      
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.warn('Failed to delete asset from Cloudinary:', err);
      }
    } else if (img.url.includes('/uploads/')) {
      // Local delete
      const filename = img.url.split('/uploads/')[1];
      const localPath = path.join(process.cwd(), 'public/uploads', filename);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.productImage.delete({ where: { id: imageId } });

      // If it was primary, promote the next image to primary
      if (img.isPrimary) {
        const nextImg = await tx.productImage.findFirst({
          where: { productId },
          orderBy: { displayOrder: 'asc' }
        });
        if (nextImg) {
          await tx.productImage.update({
            where: { id: nextImg.id },
            data: { isPrimary: true }
          });
        }
      }
    });

    return res.json({ message: 'Image deleted successfully.' });
  } catch (error) {
    console.error('Delete image error:', error);
    return res.status(500).json({ message: 'Failed to delete product image.' });
  }
};

// PATCH: Reorder product images
export const reorderProductImages = async (req, res) => {
  try {
    const { imageIds } = req.body; // Array of image IDs in desired order
    if (!imageIds || !Array.isArray(imageIds)) {
      return res.status(400).json({ message: 'imageIds array is required.' });
    }

    await prisma.$transaction(
      imageIds.map((id, index) => 
        prisma.productImage.update({
          where: { id },
          data: { 
            displayOrder: index,
            isPrimary: index === 0
          }
        })
      )
    );

    return res.json({ message: 'Images reordered successfully.' });
  } catch (error) {
    console.error('Reorder images error:', error);
    return res.status(500).json({ message: 'Failed to reorder images.' });
  }
};

// PATCH: Set primary image
export const setPrimaryImage = async (req, res) => {
  try {
    const { productId, imageId } = req.params;

    await prisma.$transaction(async (tx) => {
      // Set all other images for this product as non-primary
      await tx.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false }
      });

      // Set target image as primary
      await tx.productImage.update({
        where: { id: imageId },
        data: { isPrimary: true }
      });
    });

    return res.json({ message: 'Primary image configured successfully.' });
  } catch (error) {
    console.error('Set primary image error:', error);
    return res.status(500).json({ message: 'Failed to configure primary image.' });
  }
};
