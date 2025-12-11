const User = require('../models/users.models')
const catchAsync = require('../utilities/catchAsync.utils')
exports.addUser =(role)=> {
    return async(req,res)=>{
    const {name,password,email} = req.body;
    const user = await User.create({name,password,email,role});
    res.status(201).json({message:'add new user',data:user})
}
}

exports.getAllUsers = catchAsync( async(req,res)=>{
    const users = await User.find();
    res.status(200).json({message:'list of all users' , data:users})
}) 

exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    return next(new AppError(error.message, 500));
  }
};

exports.updateCurrentUser = async (req, res, next) => {
  try {
    const { username, phoneNumber, address } = req.body;


    if (!username || !phoneNumber || !address) {
      return next(new AppError('All fields are required', 400));
    }


    const existingUser = await User.findOne({
      username,
      _id: { $ne: req.user.id }
    });

    if (existingUser) {
      return next(new AppError('Username already in use', 409));
    }


    const user = await User.findByIdAndUpdate(
      req.user.id,
      { username, phoneNumber, address },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    return next(new AppError(error.message, 400));
  }
};