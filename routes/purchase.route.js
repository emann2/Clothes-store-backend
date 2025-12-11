const express = require('express');
const router = express.Router();
const {createPurchase , getAllPurchases,getUserPurchase} = require('../controllers/purchase.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/checkRole.middleware');

router.post('/',authenticate,authorize('user'),createPurchase);
router.get('/',authenticate,authorize('admin'),getAllPurchases);
router.get('/userPurchases',authenticate,authorize('user'),getUserPurchase)
module.exports = router;
