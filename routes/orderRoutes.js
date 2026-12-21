// TODO: create the router. See Part 6, endpoints 11-15.
import express from 'express';
import {
    createOrder,
    getAllOrders,
    getOrderByID,
    updateOrderStatus,
} from '../controllers/orderController.js';

const orderRouter = express.Router();

orderRouter.post('/', createOrder);
orderRouter.get('/', getAllOrders);
orderRouter.get('/:id', getOrderByID);
orderRouter.patch('/:id/status', updateOrderStatus);

export default orderRouter;