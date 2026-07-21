import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        subcategories: true,
        _count: {
          select: { products: true }
        }
      },
      orderBy: { displayOrder: 'asc' }
    });
    return res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, image, displayOrder = 0, status = 'ACTIVE' } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = slugify(name);

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        image,
        displayOrder: parseInt(displayOrder) || 0,
        status
      }
    });

    return res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Category with this name or slug already exists.' });
    }
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, image, displayOrder, status } = req.body;

    const exists = await prisma.category.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const data = {};
    if (name !== undefined) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (description !== undefined) data.description = description;
    if (image !== undefined) data.image = image;
    if (displayOrder !== undefined) data.displayOrder = parseInt(displayOrder) || 0;
    if (status !== undefined) data.status = status;

    const updated = await prisma.category.update({
      where: { id },
      data
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update category error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const exists = await prisma.category.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    // Instead of hard delete, we can soft delete or hard delete. Let's do a hard delete (Prisma cascade handles relations).
    await prisma.category.delete({
      where: { id }
    });

    return res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({ message: 'Internal server error. Make sure no products depend on this category.' });
  }
};

export const createSubcategory = async (req, res) => {
  try {
    const { categoryId, name, description, displayOrder = 0, status = 'ACTIVE' } = req.body;
    if (!categoryId || !name) {
      return res.status(400).json({ message: 'Category ID and Subcategory name are required.' });
    }

    const slug = slugify(name);

    const subcategory = await prisma.subcategory.create({
      data: {
        categoryId,
        name,
        slug,
        description,
        displayOrder: parseInt(displayOrder) || 0,
        status
      }
    });

    return res.status(201).json(subcategory);
  } catch (error) {
    console.error('Create subcategory error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const updateSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, displayOrder, status } = req.body;

    const exists = await prisma.subcategory.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ message: 'Subcategory not found.' });
    }

    const data = {};
    if (name !== undefined) {
      data.name = name;
      data.slug = slugify(name);
    }
    if (description !== undefined) data.description = description;
    if (displayOrder !== undefined) data.displayOrder = parseInt(displayOrder) || 0;
    if (status !== undefined) data.status = status;

    const updated = await prisma.subcategory.update({
      where: { id },
      data
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update subcategory error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

export const deleteSubcategory = async (req, res) => {
  try {
    const { id } = req.params;
    const exists = await prisma.subcategory.findUnique({ where: { id } });
    if (!exists) {
      return res.status(404).json({ message: 'Subcategory not found.' });
    }

    await prisma.subcategory.delete({
      where: { id }
    });

    return res.json({ message: 'Subcategory deleted successfully.' });
  } catch (error) {
    console.error('Delete subcategory error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
