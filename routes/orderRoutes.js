// TODO: create the router. See Part 6, endpoints 11-15.
import express from 'express';
import {
    createOrder,
    getAllOrders,
    getOrderByID,
} from '../controllers/orderController.js';

const orderRouter = express.Router();

orderRouter.post('/', createOrder);
orderRouter.get('/', getAllOrders);
orderRouter.get('/:id', getOrderByID);

export default orderRouter;