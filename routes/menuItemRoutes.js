// TODO: create the router. See Part 5, endpoints 6-10.
import express from 'express';
import {
    getAllMenuItems,
    getMenuItemByID,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
} from '../controllers/menuItemController.js';

const menuItemRouter = express.Router();

menuItemRouter.get('/', getAllMenuItems);
menuItemRouter.get('/:id', getMenuItemByID);
menuItemRouter.post('/', createMenuItem);
menuItemRouter.patch('/:id', updateMenuItem);
menuItemRouter.delete('/:id', deleteMenuItem);

export default menuItemRouter;