// TODO: write the controller functions. See Part 6, endpoints 11-15.
import mongoose from 'mongoose';
import { orderModel } from '../models/Order.js';
import { restaurantModel } from '../models/Restaurant.js';
import { menuItemModel } from '../models/MenuItem.js';

export const createOrder = async (req, res) => {
    const { customerName, customerPhone, restaurant, items } = req.body ?? {};

    if (!customerName || !customerPhone || !restaurant) {
        return res.status(400).json({
            success: false,
            error: 'customerName, customerPhone, and restaurant are required',
        });
    }

    if (!mongoose.isValidObjectId(restaurant)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Order needs at least one item',
        });
    }

    const existingRestaurant = await restaurantModel.findById(restaurant);

    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    if (!existingRestaurant.isOpen) {
        return res.status(400).json({
            success: false,
            error: 'Restaurant is closed',
        });
    }

    const orderItems = [];
    let sum = 0;

    for (const item of items) {
        const { menuItem, quantity } = item ?? {};

        if (!mongoose.isValidObjectId(menuItem)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid menu item ID',
            });
        }

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                error: 'Quantity must be a whole number of at least 1',
            });
        }

        const dbItem = await menuItemModel.findById(menuItem);

        if (!dbItem) {
            return res.status(404).json({
                success: false,
                error: 'Menu item not found',
            });
        }

        if (dbItem.restaurant.toString() !== restaurant) {
            return res.status(400).json({
                success: false,
                error: `${dbItem.name} does not belong to this restaurant`,
            });
        }

        if (!dbItem.isAvailable) {
            return res.status(400).json({
                success: false,
                error: `${dbItem.name} is not available`,
            });
        }

        orderItems.push({
            menuItem: dbItem._id,
            name: dbItem.name,
            price: dbItem.price,
            quantity,
        });

        sum += dbItem.price * quantity;
    }

    const total = Math.round(sum * 100) / 100;

    const order = await orderModel.create({
        customerName,
        customerPhone,
        restaurant,
        items: orderItems,
        total,
        status: 'pending',
    });

    res.status(201).json({
        success: true,
        data: order,
    });
};