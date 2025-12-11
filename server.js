const dotenv = require('dotenv');
dotenv.config();
const path = require('path');
const express = require('express');
const app = express();
app.use(require('./middlewares/CORS.middleware'));
app.use(express.json());
const connectDB = require('./config/database.config');
connectDB();
const authRouter = require('./routes/auth.route');
const categoryRouter = require('./routes/category.route');
const productRouter = require('./routes/product.route')
const userRouter = require('./routes/user.route');
const cartRoutes = require('./routes/cart.route');
const orderRouter = require('./routes/order.route');
const testimonialRouter = require('./routes/testiomnial.route');

app.use('/uploads', express.static(path.join(__dirname,'uploads')));
app.use('/auth', authRouter);
app.use('/products', productRouter);
app.use('/categories', categoryRouter);
app.use('/users', userRouter);
app.use('/orders', orderRouter);
app.use('/cart', cartRoutes);
app.use('/testimonials', testimonialRouter);



const port = process.env.PORT;
app.listen(port,()=>{
    console.log(`server started at port ${port}`);
})

