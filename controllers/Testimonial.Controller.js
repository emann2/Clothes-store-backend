

const Testimonial = require('../models/testimonial.model');
const User = require('../models/users.models');
const mongoose = require('mongoose');


exports.getAllTestimonials = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      rating, 
      featured, 
      sort = '-createdAt' 
    } = req.query;

    const query = { isApproved: true, isDeleted: false };


    if (rating) {
      query.rating = parseInt(rating);
    }


    if (featured === 'true') {
      query.isFeatured = true;
    }

    const testimonials = await Testimonial.find(query)
      .populate('userId', 'username email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    const count = await Testimonial.countDocuments(query);

    res.status(200).json({
      success: true,
      count: testimonials.length,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      data: testimonials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching testimonials',
      error: error.message
    });
  }
};

// @desc    Get single testimonial by ID
// @route   GET /api/testimonials/:id
// @access  Public
exports.getTestimonialById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid testimonial ID'
      });
    }

    const testimonial = await Testimonial.findOne({
      _id: id,
      isDeleted: false
    }).populate('userId', 'username email');

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    res.status(200).json({
      success: true,
      data: testimonial
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching testimonial',
      error: error.message
    });
  }
};

// @desc    Create new testimonial
// @route   POST /api/testimonials
// @access  Private (Authenticated users)
exports.createTestimonial = async (req, res) => {
  try {
    const { fullName, email, position, customerSince, rating, review, avatar } = req.body;

    // Get user ID from authenticated user (assuming auth middleware sets req.user)
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Check if user already has a testimonial
    const existingTestimonial = await Testimonial.findOne({
      userId,
      isDeleted: false
    });

    if (existingTestimonial) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a testimonial. You can update it instead.'
      });
    }

    // Create testimonial
    const testimonial = await Testimonial.create({
      userId,
      fullName,
      email,
      position,
      customerSince,
      rating,
      review,
      avatar,
      isApproved: false // Requires admin approval
    });

    res.status(201).json({
      success: true,
      message: 'Testimonial submitted successfully! It will be visible after admin approval.',
      data: testimonial
    });
  } catch (error) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating testimonial',
      error: error.message
    });
  }
};

// @desc    Update testimonial
// @route   PUT /api/testimonials/:id
// @access  Private (Owner or Admin)
exports.updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;
    const userRole = req.user?.role;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid testimonial ID'
      });
    }

    const testimonial = await Testimonial.findOne({
      _id: id,
      isDeleted: false
    });

    if (!testimonial) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    // Check ownership (user can only update their own testimonial, unless admin)
    if (userRole !== 'admin' && testimonial.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this testimonial'
      });
    }

    const { fullName, position, customerSince, rating, review, avatar } = req.body;

    // Update fields
    if (fullName) testimonial.fullName = fullName;
    if (position) testimonial.position = position;
    if (customerSince) testimonial.customerSince = customerSince;
    if (rating) testimonial.rating = rating;
    if (review) testimonial.review = review;
    if (avatar) testimonial.avatar = avatar;

    // Reset approval status when updated
    if (userRole !== 'admin') {
      testimonial.isApproved = false;
    }

    await testimonial.save();

    res.status(200).json({
      success: true,
      message: 'Testimonial updated successfully',
      data: testimonial
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating testimonial',
      error: error.message
    });
  }
};

// @desc    Delete testimonial (soft delete)
// @route   DELETE /api/testimonials/:id
// @access  Private (Owner or Admin)
exports.deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;
    const userRole = req.user?.role;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid testimonial ID'
      });
    }

    const testimonial = await Testimonial.findById(id);

    if (!testimonial || testimonial.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    // Check ownership
    if (userRole !== 'admin' && testimonial.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this testimonial'
      });
    }

    testimonial.isDeleted = true;
    await testimonial.save();

    res.status(200).json({
      success: true,
      message: 'Testimonial deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting testimonial',
      error: error.message
    });
  }
};

// @desc    Approve testimonial (Admin only)
// @route   PATCH /api/testimonials/:id/approve
// @access  Private (Admin)
exports.approveTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid testimonial ID'
      });
    }

    const testimonial = await Testimonial.findById(id);

    if (!testimonial || testimonial.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    testimonial.isApproved = true;
    await testimonial.save();

    res.status(200).json({
      success: true,
      message: 'Testimonial approved successfully',
      data: testimonial
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving testimonial',
      error: error.message
    });
  }
};

// @desc    Toggle featured status (Admin only)
// @route   PATCH /api/testimonials/:id/feature
// @access  Private (Admin)
exports.toggleFeatured = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid testimonial ID'
      });
    }

    const testimonial = await Testimonial.findById(id);

    if (!testimonial || testimonial.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Testimonial not found'
      });
    }

    testimonial.isFeatured = !testimonial.isFeatured;
    await testimonial.save();

    res.status(200).json({
      success: true,
      message: `Testimonial ${testimonial.isFeatured ? 'featured' : 'unfeatured'} successfully`,
      data: testimonial
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error toggling featured status',
      error: error.message
    });
  }
};

// @desc    Get user's own testimonials
// @route   GET /api/testimonials/my-testimonials
// @access  Private
exports.getMyTestimonials = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;

    const testimonials = await Testimonial.find({
      userId,
      isDeleted: false
    }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching your testimonials',
      error: error.message
    });
  }
};

// @desc    Get testimonials statistics (Admin only)
// @route   GET /api/testimonials/stats
// @access  Private (Admin)
exports.getTestimonialStats = async (req, res) => {
  try {
    const stats = await Testimonial.aggregate([
      {
        $match: { isDeleted: false }
      },
      {
        $group: {
          _id: null,
          totalTestimonials: { $sum: 1 },
          approvedTestimonials: {
            $sum: { $cond: ['$isApproved', 1, 0] }
          },
          pendingTestimonials: {
            $sum: { $cond: ['$isApproved', 0, 1] }
          },
          averageRating: { $avg: '$rating' },
          featuredCount: {
            $sum: { $cond: ['$isFeatured', 1, 0] }
          }
        }
      }
    ]);

    const ratingDistribution = await Testimonial.aggregate([
      {
        $match: { isDeleted: false, isApproved: true }
      },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: stats[0] || {},
        ratingDistribution
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};
