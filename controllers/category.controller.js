const Category = require('../models/category.model');


exports.createMainCategory = async (req, res, next) => {
  const { name, slug, gender } = req.body;

  if (!name || !slug || !gender) {
    return res
      .status(400)
      .json({ message: 'name, slug, gender are required' });
  }

  const category = await Category.create({
    name,
    slug,
    gender,
    parent: null,
  });

  res.status(201).json({
    message: 'Main category created',
    data: category,
  });
};

exports.createSubCategory = async (req, res, next) => {
  const { name, slug, gender, parentId } = req.body;

  if (!name || !slug || !gender || !parentId) {
    return res
      .status(400)
      .json({ message: 'name, slug, gender, parentId are required' });
  }

  const parentCategory = await Category.findById(parentId);
  if (!parentCategory) {
    return res.status(404).json({ message: 'Parent category not found' });
  }

  const subCategory = await Category.create({
    name,
    slug,
    gender,
    parent: parentId,
  });

  return res.status(201).json({
    message: 'Sub-category created',
    data: subCategory,
  });
};

exports.getSubCategoriesByGender = async (req, res, next) => {
  const { gender } = req.params;

  if (!['men', 'women'].includes(gender)) {
    return res.status(400).json({ message: 'Invalid gender' });
  }

  const subCategories = await Category.find({
    gender,
    parent: { $ne: null },
    isActive: true,
  }).sort('name');

  return res.status(200).json({
    message: `subcategories for ${gender}`,
    data: subCategories,
  });
};
