// routes/product.route.js
const express = require('express');
const router = express.Router();
const { upload } = require('../middlewares/upload.middleware');
const {getAllProducts,getPaginationProducts,getProductBySlug,addProduct,updateProduct,deleteProducts} = require('../controllers/productController');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/checkRole.middleware');


router.get('/', getAllProducts);

router.get('/PaginationProducts', getPaginationProducts);

router.get('/:slug', getProductBySlug);

router.post('/',authenticate,authorize('admin'),upload.single('image'),addProduct);

router.patch('/:id',authenticate,authorize('admin'),upload.single('image'),updateProduct);

router.delete('/:id',authenticate,authorize('admin'),deleteProducts);

module.exports = router;
