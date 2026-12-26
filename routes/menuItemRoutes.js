// TODO: create the router. See Part 5, endpoints 6-10.
import express from 'express';
import {
    getAllMenuItems,
    getMenuItemByID,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
} from '../controllers/menuItemController.js';
import {
    createMenuItemValidator,
    getMenuItemsValidator,
    handleValidationErrors,
    objectIDParamValidator,
    paginationValidator,
    updateMenuItemValidator
} from '../middleware/validator.js';

const menuItemRouter = express.Router();

menuItemRouter.get(
    '/',
    paginationValidator,
    getMenuItemsValidator,
    handleValidationErrors,
    getAllMenuItems
);

menuItemRouter.get(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    getMenuItemByID
);

menuItemRouter.post(
    '/',
    createMenuItemValidator,
    handleValidationErrors,
    createMenuItem
);

menuItemRouter.patch(
    '/:id',
    objectIDParamValidator(),
    updateMenuItemValidator,
    handleValidationErrors,
    updateMenuItem
);

menuItemRouter.delete(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    deleteMenuItem
);

export default menuItemRouter;