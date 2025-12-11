
const express = require('express');
const router = express.Router();
const {
  getAllTestimonials,
  getTestimonialById,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  approveTestimonial,
  toggleFeatured,
  getMyTestimonials,
  getTestimonialStats
} = require('../controllers/Testimonial.Controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/checkRole.middleware');


router.get('/', getAllTestimonials);
router.get('/:id', getTestimonialById);


router.post('/', authenticate, createTestimonial);
router.get('/user/my-testimonials', authenticate, getMyTestimonials);
router.put('/:id', authenticate, updateTestimonial);
router.delete('/:id', authenticate, deleteTestimonial);


router.patch('/:id/approve', authenticate, authorize('admin'), approveTestimonial);
router.patch('/:id/feature', authenticate, authorize('admin'), toggleFeatured);
router.get('/admin/stats', authenticate, authorize('admin'), getTestimonialStats);

module.exports = router;
