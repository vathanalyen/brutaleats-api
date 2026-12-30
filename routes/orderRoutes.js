// TODO: create the router. See Part 6, endpoints 11-15.
import express from 'express';
import {
    assignDriverValidator,
    createOrderValidator,
    getOrdersValidator,
    handleValidationErrors,
    objectIDParamValidator,
    paginationValidator,
    updateOrderStatusValidator
} from '../middleware/validator.js';
import {
    createOrder,
    getAllOrders,
    getOrderByID,
    updateOrderStatus,
    deleteOrder,
    assignDriver,
} from '../controllers/orderController.js';

const orderRouter = express.Router();

orderRouter.post(
    '/',
    createOrderValidator,
    handleValidationErrors,
    createOrder
);

orderRouter.get(
    '/',
    paginationValidator,
    getOrdersValidator,
    handleValidationErrors,
    getAllOrders
);

orderRouter.get(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    getOrderByID
);

orderRouter.patch(
    '/:id/status',
    objectIDParamValidator(),
    updateOrderStatusValidator,
    handleValidationErrors,
    updateOrderStatus
);
orderRouter.delete(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    deleteOrder
);

orderRouter.patch(
    '/:id/driver',
    objectIDParamValidator(),
    assignDriverValidator,
    handleValidationErrors,
    assignDriver
);

export default orderRouter;