// TODO: write the controller functions. See Part 4, endpoints 1-5.
import mongoose from 'mongoose';
import { matchedData  } from 'express-validator';
import { restaurantModel } from '../models/Restaurant.js';
import { menuItemModel } from '../models/MenuItem.js'
import { orderModel } from '../models/Order.js';
import { reviewModel } from '../models/Review.js';

// ---------- Restaurant ----------

const customLabels = {
    docs: 'data',
    totalDocs: 'total',
    limit: 'limit',
    page: 'page',
    totalPages: 'totalPages',
    hasNextPage: 'hasNextPage',
    hasPrevPage: 'hasPrevPage',
    nextPage: false,
    prevPage: false,
    pagingCounter: false,
    meta: 'pagination'
};

export const getAllRestaurants = async (req, res) => {
    const {
        page = 1,
        limit = 10,
        category,
        search,
        sort = '-createdAt',
    } = matchedData(req, { locations: ['query'] });

    const filter = {};

    if (category) {
        filter.category = category;
    }

    if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.name = { $regex: escapedSearch, $options: 'i' };
    }

    const result = await restaurantModel.paginate(filter, {
        page: Number(page),
        limit: Number(limit),
        sort,
        customLabels,
    });

    res.status(200).json({
        success: true,
        ...result,
    });
};

export const getRestaurantByID = async (req, res) => {
    const { id } = req.params;

    const restaurant = await restaurantModel.findById(id);

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    res.status(200).json({
        success: true,
        data: restaurant,
    });
};

export const createRestaurant = async (req, res) => {
    const data = matchedData(req, { locations: ['body'] });

    const restaurant = await restaurantModel.create(data);

    res.status(201).json({
        success: true,
        data: restaurant,
    });
};

export const updateRestaurant = async (req, res) => {
    const { id } = req.params;
    const updates = matchedData(req, { locations: ['body'] });

    const restaurant = await restaurantModel.findById(id);

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    Object.assign(restaurant, updates);
    await restaurant.save();

    res.status(200).json({
        success: true,
        data: restaurant,
    })
};

export const deleteRestaurant = async (req, res) => {
    const { id } = req.params;

    const restaurant = await restaurantModel.findById(id);

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    await Promise.all([
        menuItemModel.deleteMany({ restaurant: restaurant._id }),
        orderModel.deleteMany({ restaurant: restaurant._id }),
        reviewModel.deleteMany({ restaurant: restaurant._id }),
        restaurant.deleteOne(),
    ]);

    res.status(204).send();
};