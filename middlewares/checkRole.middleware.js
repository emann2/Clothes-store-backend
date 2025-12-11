exports.authorize = (...allowedRole) =>{
    return (req,res,next)=>{
        const role = req.user.role;
        if(allowedRole.includes(role)){
            return next();
        }
        return res.status(403).json({message:"access denied"});
    }
}