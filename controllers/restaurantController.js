// TODO: write the controller functions. See Part 4, endpoints 1-5.
import mongoose from 'mongoose';
import { restaurantModel } from '../models/Restaurant.js';
import { menuItemModel } from '../models/MenuItem.js'
import { orderModel } from '../models/Order.js';
import { reviewModel } from '../models/Review.js';

// ---------- Restaurant ----------

const VALID_CATEGORIES = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const VALID_SORTS = ['rating', '-rating', 'name'];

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
    const { category, search, sort } = req.query;

    // 1. Validate page & limit
    const page = req.query.page !== undefined ? Number(req.query.page) : 1;
    const limit = req.query.limit !== undefined ? Number(req.query.limit) : 10;

    if (!Number.isInteger(page) || page < 1) {
        return res.status(400).json({
            success: false,
            error: 'Page must be a whole number greater than or equal to 1'
        })
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
        return res.status(400).json({
            success: false,
            error: 'Limit must be between 1 and 100',
        })
    }

    // 2. Build filter
    const filter = {}

    if (category !== undefined) {
        if (!VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
            })
        }
        filter.category = category;
    }

    if (search !== undefined && String(search).trim() !== '') {
        const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.name = { $regex: escapedSearch, $options: 'i' };
    }

    // 3. Validate sort
    let sortBy = '-createdAt';
    if (sort !== undefined) {
        if (!VALID_SORTS.includes(sort)) {
            return res.status(400).json({
                success: false,
                error: `Invalid sort. Must be one of: ${VALID_SORTS.join(', ')}`,
            });
        }
        sortBy = sort
    }

    // 4. Paginate
    const result = await restaurantModel.paginate(filter, {
        page,
        limit,
        sort: sortBy,
        customLabels,
    });

    res.status(200).json({
        success: true,
        ...result,
    });
};

export const getRestaurantByID = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        })
    }

    const restaurant = await restaurantModel.findById(id)

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    res.status(200).json({
        success: true,
        data: restaurant,
    })
}

export const createRestaurant = async (req, res) => {
    const { name, category, address, phone, isOpen } = req.body ?? {};

    if (!name || !category || !address) {
        return res.status(400).json({
            success: false,
            error: 'name, category, and address are required'
        })
    }
    if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({
            success: false,
            error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
        });
    }

    const restaurant = await restaurantModel.create({
        name,
        category,
        address,
        phone,
        isOpen,
    });

    res.status(201).json({
        success: true,
        data: restaurant,
    })
}

export const updateRestaurant = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        })
    }

    const restaurant = await restaurantModel.findById(id);

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    const { name, category, address, phone, isOpen } = req.body ?? {};

    if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({
            success: false,
            error: `Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`,
        });
    }

    if (name !== undefined) restaurant.name = name;
    if (category !== undefined) restaurant.category = category;
    if (address !== undefined) restaurant.address = address;
    if (phone !== undefined) restaurant.phone = phone;
    if (isOpen !== undefined) restaurant.isOpen = isOpen;

    await restaurant.save();

    res.status(200).json({
        success: true,
        data: restaurant,
    })
}

export const deleteRestaurant = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        })
    }

    const restaurant = await restaurantModel.findById(id);

    if (!restaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    await Promise.all([
        menuItemModel.deleteMany({ restaurantID: restaurant._id }),
        orderModel.deleteMany({ restaurantID: restaurant._id }),
        reviewModel.deleteMany({ restaurantID: restaurant._id }),
        restaurant.deleteOne(),
    ]);

    res.status(204).send();
}








// export const deleteRestaurant = async (req, res) => {
//     const restaurant = await requireRestaurant(req, res)
//     if (!restaurant) return

//     await Promise.all([
//         menuItemModel.deleteMany({ restaurantID: restaurant._id }),
//         orderModel.deleteMany({ restaurantID: restaurant._id }),
//         reviewModel.deleteMany({ restaurantID: restaurant._id }),
//         restaurant.deleteOne(),
//     ])

//     res.status(204).send
// }

