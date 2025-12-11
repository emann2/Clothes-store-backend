const {getSalesReport} = require('../controllers/salesReport.controller');
const {authenticate} = require('../middlewares/auth.middleware');
const {authorize} = require('../middlewares/checkRole.middleware');
const express = require('express');
const router = express.Router();

router.get('/',authenticate,authorize('admin'),getSalesReport)

module.exports = router;