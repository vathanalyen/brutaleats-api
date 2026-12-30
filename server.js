import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import restaurantRouter from './routes/restaurantRoutes.js';
import menuItemRouter from './routes/menuItemRoutes.js';
import orderRouter from './routes/orderRoutes.js';
import reviewRouter, { standaloneReviewRouter } from './routes/reviewRoutes.js';
import driverRouter from './routes/driverRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// TODO: add your logger middleware
app.use(logger)

// Test route
app.get('/api/health', (req, res) => {
  res.json({ success: true, data: 'API is running' });
});

// TODO: import your routers from ./routes and use them here
app.use('/api/restaurants', restaurantRouter);
app.use('/api/menu-items', menuItemRouter);
app.use('/api/orders', orderRouter);
app.use('/api/restaurants/:restaurantId/reviews', reviewRouter);
app.use('/api/reviews', standaloneReviewRouter);
app.use('/api/drivers', driverRouter);

// TODO: add the "Route not found" handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// TODO: add your error handler (it must be last)
app.use(errorHandler);

// Connect to MongoDB, then start the server
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
