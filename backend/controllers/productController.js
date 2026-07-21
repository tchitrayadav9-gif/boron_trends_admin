import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Slug helper
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-'); // Replace multiple - with single -
};

// GET all products with filtering, search, and pagination
export const getProducts = async (req, res) => {
  try {
    const { search, categoryId, status, page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (status) {
      where.status = status;
    } else {
      // Don't show fully deleted ones, but show ACTIVE/DRAFT/INACTIVE
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        skip,
        take,
        include: {
          category: { select: { name: true } },
          images: { where: { isPrimary: true }, take: 1 },
          variants: { select: { stock: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.product.count({ where })
    ]);

    // Format products to include total stock aggregation
    const formattedProducts = products.map(prod => {
      const totalStock = prod.variants.reduce((acc, curr) => acc + curr.stock, 0);
      return {
        ...prod,
        totalStock,
        primaryImage: prod.images[0]?.url || null
      };
    });

    return res.json({
      products: formattedProducts,
      totalCount,
      page: parseInt(page),
      totalPages: Math.ceil(totalCount / take)
    });
  } catch (error) {
    console.error('Get products error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET single product by ID with all details
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { displayOrder: 'asc' } },
        variants: { orderBy: { size: 'asc' } },
        category: true,
        subcategory: true
      }
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json(product);
  } catch (error) {
    console.error('Get product details error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// CREATE new product
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      shortDescription,
      fullDescription,
      brand = 'Boron Trends',
      categoryId,
      subcategoryId,
      originalPrice,
      sellingPrice,
      discountPercentage,
      material,
      fit,
      pattern,
      sleeveType,
      neckType,
      occasion,
      careInstructions,
      isFeatured = false,
      isTrending = false,
      isBestSeller = false,
      isNewArrival = false,
      status = 'DRAFT',
      images = [], // Array of URLs or { url, isPrimary }
      variants = [] // Array of { sku, color, size, stock }
    } = req.body;

    if (!name || !sku || !categoryId || !originalPrice || !sellingPrice) {
      return res.status(400).json({ message: 'Missing required product parameters.' });
    }

    const slug = slugify(name) + '-' + Date.now().toString().slice(-4);

    const newProduct = await prisma.$transaction(async (tx) => {
      // 1. Create product
      const product = await tx.product.create({
        data: {
          name,
          slug,
          sku,
          shortDescription,
          fullDescription,
          brand,
          categoryId,
          subcategoryId: subcategoryId || null,
          originalPrice: parseFloat(originalPrice),
          sellingPrice: parseFloat(sellingPrice),
          discountPercentage: discountPercentage ? parseFloat(discountPercentage) : null,
          material,
          fit,
          pattern,
          sleeveType,
          neckType,
          occasion,
          careInstructions,
          isFeatured,
          isTrending,
          isBestSeller,
          isNewArrival,
          status
        }
      });

      // 2. Add Images
      if (images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((img, idx) => ({
            productId: product.id,
            url: typeof img === 'string' ? img : img.url,
            isPrimary: typeof img === 'string' ? idx === 0 : !!img.isPrimary,
            displayOrder: idx
          }))
        });
      }

      // 3. Add Variants
      if (variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map(v => ({
            productId: product.id,
            sku: v.sku || `${sku}-${v.color.toUpperCase().slice(0, 3)}-${v.size.toUpperCase()}`,
            color: v.color,
            size: v.size,
            stock: parseInt(v.stock) || 0,
            status: 'ACTIVE'
          }))
        });
      }

      return product;
    });

    const fullProduct = await prisma.product.findUnique({
      where: { id: newProduct.id },
      include: { images: true, variants: true }
    });

    return res.status(201).json(fullProduct);
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'A product with this SKU or Name already exists.' });
    }
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// UPDATE product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      sku,
      shortDescription,
      fullDescription,
      brand,
      categoryId,
      subcategoryId,
      originalPrice,
      sellingPrice,
      discountPercentage,
      material,
      fit,
      pattern,
      sleeveType,
      neckType,
      occasion,
      careInstructions,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      status,
      images, // Full array of images to sync
      variants // Full array of variants to sync
    } = req.body;

    const productExists = await prisma.product.findUnique({ where: { id } });
    if (!productExists) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const dataToUpdate = {};
    if (name !== undefined) {
      dataToUpdate.name = name;
      dataToUpdate.slug = slugify(name) + '-' + id.slice(0, 4);
    }
    if (sku !== undefined) dataToUpdate.sku = sku;
    if (shortDescription !== undefined) dataToUpdate.shortDescription = shortDescription;
    if (fullDescription !== undefined) dataToUpdate.fullDescription = fullDescription;
    if (brand !== undefined) dataToUpdate.brand = brand;
    if (categoryId !== undefined) dataToUpdate.categoryId = categoryId;
    if (subcategoryId !== undefined) dataToUpdate.subcategoryId = subcategoryId || null;
    if (originalPrice !== undefined) dataToUpdate.originalPrice = parseFloat(originalPrice);
    if (sellingPrice !== undefined) dataToUpdate.sellingPrice = parseFloat(sellingPrice);
    if (discountPercentage !== undefined) {
      dataToUpdate.discountPercentage = discountPercentage ? parseFloat(discountPercentage) : null;
    }
    if (material !== undefined) dataToUpdate.material = material;
    if (fit !== undefined) dataToUpdate.fit = fit;
    if (pattern !== undefined) dataToUpdate.pattern = pattern;
    if (sleeveType !== undefined) dataToUpdate.sleeveType = sleeveType;
    if (neckType !== undefined) dataToUpdate.neckType = neckType;
    if (occasion !== undefined) dataToUpdate.occasion = occasion;
    if (careInstructions !== undefined) dataToUpdate.careInstructions = careInstructions;
    if (isFeatured !== undefined) dataToUpdate.isFeatured = isFeatured;
    if (isTrending !== undefined) dataToUpdate.isTrending = isTrending;
    if (isBestSeller !== undefined) dataToUpdate.isBestSeller = isBestSeller;
    if (isNewArrival !== undefined) dataToUpdate.isNewArrival = isNewArrival;
    if (status !== undefined) dataToUpdate.status = status;

    await prisma.$transaction(async (tx) => {
      // 1. Update basic details
      await tx.product.update({
        where: { id },
        data: dataToUpdate
      });

      // 2. Sync Images if provided
      if (images !== undefined) {
        // Simple strategy: delete existing and insert new ones
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (images.length > 0) {
          await tx.productImage.createMany({
            data: images.map((img, idx) => ({
              productId: id,
              url: typeof img === 'string' ? img : img.url,
              isPrimary: typeof img === 'string' ? idx === 0 : !!img.isPrimary,
              displayOrder: idx
            }))
          });
        }
      }

      // 3. Sync Variants if provided
      if (variants !== undefined) {
        // For variants, we must update existing ones, add new ones, or delete ones not present
        const existingVariants = await tx.productVariant.findMany({
          where: { productId: id }
        });

        const newVariantsToCreate = [];
        const variantIdsToKeep = [];

        for (const v of variants) {
          if (v.id) {
            // Update existing
            variantIdsToKeep.push(v.id);
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                sku: v.sku,
                color: v.color,
                size: v.size,
                stock: parseInt(v.stock) || 0,
                status: v.status || 'ACTIVE'
              }
            });
          } else {
            // Create new
            newVariantsToCreate.push({
              productId: id,
              sku: v.sku || `${sku || productExists.sku}-${v.color.toUpperCase().slice(0, 3)}-${v.size.toUpperCase()}`,
              color: v.color,
              size: v.size,
              stock: parseInt(v.stock) || 0,
              status: 'ACTIVE'
            });
          }
        }

        // Delete variants not sent in update
        await tx.productVariant.deleteMany({
          where: {
            productId: id,
            id: { notIn: variantIdsToKeep }
          }
        });

        if (newVariantsToCreate.length > 0) {
          await tx.productVariant.createMany({
            data: newVariantsToCreate
          });
        }
      }
    });

    const updatedProduct = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true }
    });

    return res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// DELETE/ARCHIVE product (sets status to INACTIVE)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await prisma.product.update({
      where: { id },
      data: { status: 'INACTIVE' }
    });

    return res.json({ message: 'Product archived/deactivated successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
