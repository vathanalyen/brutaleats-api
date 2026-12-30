// TODO: write the controller functions. See Part 5, endpoints 6-10.
import mongoose from 'mongoose'
import { matchedData } from 'express-validator';
import { menuItemModel } from '../models/MenuItem.js';
import { restaurantModel } from '../models/Restaurant.js';

// ---------- MenuItem ----------

export const getAllMenuItems = async (req, res) => {
    const {
        page = 1,
        limit = 10,
        restaurant,
        minPrice,
        maxPrice,
        isAvailable,
        sort = '-createdAt',
    } = matchedData(req, { locations: ['query'] });

    const filter = {};

    if (restaurant) {
        filter.restaurant = restaurant;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};
        if (minPrice !== undefined) filter.price.$gte = minPrice;
        if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    if (isAvailable !== undefined) {
        filter.isAvailable = isAvailable;
    }

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);
    const skip = (parsedPage - 1) * parsedLimit;

    const [items, total] = await Promise.all([
        menuItemModel.find(filter).sort(sort).skip(skip).limit(parsedLimit),
        menuItemModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / parsedLimit);

    res.status(200).json({
        success: true,
        data: items,
        pagination: {
            page: parsedPage,
            limit: parsedLimit,
            total,
            totalPages,
            hasNextPage: parsedPage < totalPages,
            hasPrevPage: parsedPage > 1,
        },
    });
};

export const getMenuItemByID = async (req, res) => {
    const { id } = req.params;

    const menuItem = await menuItemModel.findById(id).populate('restaurant');

    if (!menuItem) {
        return res.status(404).json({
            success: false,
            error: 'Menu Item not found',
        });
    }

    res.status(200).json({
        success: true,
        data: menuItem,
    });
};

export const createMenuItem = async (req, res) => {
    const data = matchedData(req, { locations: ['body'] });

    const existingRestaurant = await restaurantModel.findById(data.restaurant);

    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found'
        });
    }

    const menuItem = await menuItemModel.create(data);

    res.status(201).json({
        success: true,
        data: menuItem,
    });
};

export const updateMenuItem = async (req, res) => {
    const { id } = req.params;
    const updates = matchedData(req, { locations: ['body'] });

    const updatedItem = await menuItemModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

    if (!updatedItem) {
        return res.status(404).json({
            success: false,
            error: 'Menu item not found',
        });
    }

    res.status(200).json({
        success: true,
        data: updatedItem,
    });
};

export const deleteMenuItem = async (req, res) => {
    const { id } = req.params;

    const deletedItem = await menuItemModel.findByIdAndDelete(id);

    if (!deletedItem) {
        return res.status(404).json({
            success: false,
            error: 'Menu item not found',
        });
    }

    res.status(200).json({
        success: true,
        message: 'Menu item deleted',
    });
};