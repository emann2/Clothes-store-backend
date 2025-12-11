
const Product = require('../models/products.models');
const logger = require('../utilities/logger.utils');
const Category = require('../models/category.model');


exports.getAllProducts = async (req, res) => {
  try {
    logger.info('user listed products');

    const products = await Product.find({ isDeleted: false })
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug');


    if (products.length === 0) {
      logger.warn('user listed empty products');
    }

    res.status(200).json({ message: 'all products', data: products });
  } catch (error) {
    logger.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getPaginationProducts = (req, res) => {
  res.status(200).json(res.paginatedResult);
};


exports.getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await Product.findOne({ slug, isDeleted: false });

    if (!product) {
      return res.status(404).json({ message: 'Error, product not found' });
    }

    res.status(200).json({ message: `product (${slug}) info`, data: product });
  } catch (error) {
    logger.error('Error fetching product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


exports.addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      slug,
      categoryName,
      subcategoryName,
    } = req.body;

    console.log('req.body =', req.body);
    console.log('req.file =', req.file);

  
    if (!name || !price || !stock || !slug || !categoryName) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

  
    const mainCategory = await Category.findOne({
      name: categoryName,
      parent: null,
    });

    if (!mainCategory) {
      return res
        .status(400)
        .json({ message: 'Main category not found with this name' });
    }

    let subCategory = null;
    if (subcategoryName) {
      subCategory = await Category.findOne({
        name: subcategoryName,
        parent: mainCategory._id,
      });

      if (!subCategory) {
        return res
          .status(400)
          .json({ message: 'Sub-category not found with this name' });
      }
    }

    
    const imgURL = req.file?.filename || null;

    
    const product = await Product.create({
      name,
      description: description || '',
      price,
      stock,
      slug,
      category: mainCategory._id,
      subcategory: subCategory?._id || null,
      imgURL,
    });

    logger.info(`Product created: ${product.name}`);

    res.status(201).json({
      message: 'product created successfully',
      data: product,
    });
  } catch (error) {
    logger.error('Error adding product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = { ...req.body };

    
    if (req.file?.filename) {
      updateData.imgURL = req.file.filename;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({ message: 'error, product not found' });
    }

    logger.info(`Product updated: ${updatedProduct.name}`);

    res.status(200).json({
      message: 'product updated successfully',
      data: updatedProduct,
    });
  } catch (error) {
    logger.error('Error updating product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DELETE /products/:id (admin) - soft delete
exports.deleteProducts = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'error, product not found' });
    }

    logger.info(`Product deleted: ${product.name}`);

    res.status(200).json({
      message: 'product deleted (soft)',
      data: product,
    });
  } catch (error) {
    logger.error('Error deleting product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
