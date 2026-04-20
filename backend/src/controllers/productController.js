const prisma = require('../config/db');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

const getProducts = async (req, res) => {
  const { search, category } = req.query;
  try {
    const where = {};
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }
    if (category) {
      where.category = category;
    }
    const products = await prisma.product.findMany({ where, orderBy: { createdAt: 'desc' } });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
    });
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;
    let imageUrl = '';

    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'auto_spare_parts',
        });
        imageUrl = result.secure_url;
        fs.unlinkSync(req.file.path);
      } else {
        imageUrl = `/uploads/${req.file.filename}`;
      }
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock, 10),
        category,
        imageUrl,
      },
    });

    await prisma.inventoryLog.create({
      data: {
        productId: product.id,
        type: 'ADD',
        quantity: product.stock,
        reason: 'Initial stock',
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category } = req.body;
    
    const currentProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!currentProduct) return res.status(404).json({ error: 'Not found' });

    let imageUrl = currentProduct.imageUrl;

    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'auto_spare_parts',
        });
        imageUrl = result.secure_url;
        fs.unlinkSync(req.file.path);
      } else {
        imageUrl = `/uploads/${req.file.filename}`;
      }
    }

    const updatedStock = parseInt(stock, 10);
    const stockDiff = updatedStock - currentProduct.stock;

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: updatedStock,
        category,
        imageUrl,
      },
    });

    if (stockDiff !== 0) {
      await prisma.inventoryLog.create({
        data: {
          productId: product.id,
          type: stockDiff > 0 ? 'ADD' : 'SUBTRACT',
          quantity: Math.abs(stockDiff),
          reason: 'Manual stock update',
        },
      });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
