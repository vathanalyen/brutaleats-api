// TODO: create the router. See Part 5, endpoints 6-10.
import express from 'express';
import {
    getAllMenuItems,
    getMenuItemByID,
    createMenuItem,
    updateMenuItem,
} from '../controllers/menuItemController.js';

const menuItemRouter = express.Router();

menuItemRouter.get('/', getAllMenuItems);
menuItemRouter.get('/:id', getMenuItemByID);
menuItemRouter.post('/', createMenuItem);
menuItemRouter.patch('/:id', updateMenuItem);

export default menuItemRouter;