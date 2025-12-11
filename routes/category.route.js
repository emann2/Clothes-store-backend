const express = require('express');
const router = express.Router();

const {
  createMainCategory,
  getSubCategoriesByGender,
  createSubCategory,
} = require('../controllers/category.controller');

const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/checkRole.middleware');


router.post('/main', authenticate, authorize('admin'), createMainCategory);


router.post('/sub', authenticate, authorize('admin'), createSubCategory);

router.get('/:gender/subcategories', getSubCategoriesByGender);

module.exports = router;
