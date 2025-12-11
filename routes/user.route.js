const {addUser,getAllUsers,getCurrentUser,updateCurrentUser} = require('../controllers/user.controller');
const express = require('express');
const router = express.Router();
const {authenticate}= require('../middlewares/auth.middleware')
const {authorize} = require('../middlewares/checkRole.middleware');


router.post('/',addUser('user'));
router.post('/addAdmin',authenticate,authorize('admin'),addUser('admin'))
router.get('/',authenticate , authorize('admin') , getAllUsers);
router.get('/me', authenticate, getCurrentUser);
router.put('/me', authenticate, updateCurrentUser);

module.exports = router;