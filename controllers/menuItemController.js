// TODO: write the controller functions. See Part 5, endpoints 6-10.
import mongoose from 'mongoose'
import { menuItemModel } from '../models/MenuItem.js';
import { restaurantModel } from '../models/Restaurant.js';

// ---------- MenuItem ----------

const VALID_SORTS = ['price', '-price'];

export const getAllMenuItems = async (req, res) => {
    const { restaurant, minPrice, maxPrice, isAvailable, sort, page = '1', limit = '10' } = req.query;

    const filter = {}

    // Filter by restaurant ID
    if (restaurant !== undefined) {
        if (!mongoose.isValidObjectId(restaurant)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid restaurant ID',
            });
        }
        filter.restaurant = restaurant;
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};

        if (minPrice !== undefined) {
            const parsedMin = Number(minPrice);
            if (minPrice === '' || Number.isNaN(parsedMin) || parsedMin < 0) {
                return res.status(400).json({
                    success: false,
                    error: 'minPrice must be a number',
                });
            }
            filter.price.$gte = parsedMin;
        }

        if (maxPrice !== undefined) {
            const parsedMax = Number(maxPrice);
            if (maxPrice === '' || Number.isNaN(parsedMax) || parsedMax < 0) {
                return res.status(400).json({
                    success: false,
                    error: 'maxPrice must be a number',
                });
            }
            filter.price.$lte = parsedMax;
        }

        if (filter.price.$gte !== undefined && filter.price.$lte !== undefined && filter.price.$gte > filter.price.$lte) {
            return res.status(400).json({
                success: false,
                error: 'minPrice cannot be greater than maxPrice'
            });
        }
    }

    // Filter by availability
    if (isAvailable !== undefined) {
        if (isAvailable !== 'true' && isAvailable !== 'false') {
            return res.status(400).json({
                success: false,
                error: 'isAvailable must be true or false',
            });
        }
        filter.isAvailable = isAvailable === 'true';
    }

    // Validate sort
    let sortOption = '-createdAt';
    if (sort !== undefined) {
        if (!VALID_SORTS.includes(sort)) {
            return res.status(400).json({
                success: false,
                error: `Invalid sort. Must be one of: ${VALID_SORTS.join(', ')}`,
            });
        }
        sortOption = sort;  
    }

    // Validate pagination
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (!Number.isInteger(parsedPage) || parsedPage < 1 ) {
        return res.status(400).json({
            success: false,
            error: 'Page must be a positive integer',
        });

    }

    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
        return res.status(400).json({
            success: false,
            error: 'Limit must be between 1 and 100',
        });
    }

    const skip = (parsedPage - 1) * parsedLimit;

    const [items, total] = await Promise.all([
        menuItemModel.find(filter).sort(sortOption).skip(skip).limit(parsedLimit),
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

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid menu item ID',
        });
    }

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
    const { name, description, price, restaurant, isAvailable } = req.body ?? {};

    if (!name || price === undefined || !restaurant) {
        return res.status(400).json({
            success: false,
            error: 'name, price, and restaurant are required',
        });
    }

    if (typeof price !== 'number' || Number.isNaN(price) || price < 0.5) {
        return res.status(400).json({
            success: false,
            error: 'Price must be a number of at least 0.5',
        });
    }

    if (!mongoose.isValidObjectId(restaurant)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        });
    }

    const existingRestaurant = await restaurantModel.findById(restaurant);

    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    if (isAvailable !== undefined && typeof isAvailable !== 'boolean') {
        return res.status(400).json({
            success: false,
            error: 'isAvailable must be a boolean',
        });
    }

    const menuItem = await menuItemModel.create({
        name,
        description,
        price,
        restaurant,
        isAvailable,
    });

    res.status(201).json({
        success: true,
        data: menuItem,
    });
};

export const updateMenuItem = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid menu item ID',
        });
    }

    const body = req.body ?? {};

    if (body.restaurant !== undefined) {
        return res.status(400).json({
            success: false,
            error: 'Cannot change the restaurant of a menu item',
        });
    }

    const allowedFields = ['name', 'description', 'price', 'isAvailable'];
    const updates = {};

    for (const field of allowedFields) {
        if (body[field] !== undefined) {
            updates[field] = body[field];
        }
    }

    try {
        const updatedItem = await menuItemModel.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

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
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                error: error.message,
            });
        }
        throw error;
    }
};

export const deleteMenuItem = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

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




// const findMenuItem = (req, restaurant) =>
//     isValidID(req.params.menuItemID)
//         ? menuItemModel.findOne({ _id: req.params.menuItemID, restaurantID: restaurant._id})
//         : null

// export const getMenuItems = async (req, res) => {
//     const restaurant = await requireRestaurant(req, res)
//     if (!restaurant) return
//     res.status(200).json(await menuItemModel.find({ restaurantID: restaurant._id}).sort({ _id: 1 }))
// } 

// export const getMenuItemByID = async (req, res) => {
//     const restaurant = await requireRestaurant(req, res)
//     if (!restaurant) return

//     const menuItem = await findMenuItem(req, restaurant)
//     if (!menuItem) return res.status(404).json({ error: 'Menu item not found' })
//     res.status(200).json(menuItem)
// }

// export const createMenuItem = async (req, res) => {
//     const restaurant = await requireRestaurant(req, res)
//     if (!restaurant) return

//     const { name, description, price, isAvailable } = req.body ?? {}
//     if (!name || !price) {
//         return res.status(400).json({error: 'Name and price are required'})
//     }

//     const menuItem = await menuItemModel.create({ restaurantID: restaurant._id, name, description, price, isAvailable })
//     res.status(201).json(menuItem)
// }

// export const updateMenuItem = async (req, res) => {
//     const restaurant = await requireRestaurant(req, res)
//     if (!restaurant) return

//     const menuItem = await findMenuItem(req, restaurant)
//     if (!menuItem) return res.status(404).json({ error: 'Menut item not found'})

//     const { name, description, price, isAvailable } = req.body ?? {}

//     if (name !== undefined) menuItem.name = name
//     if (description !== undefined) menuItem.description = description
//     if (price !== undefined) menuItem.price = price
//     if (isAvailable !== undefined) menuItem.isAvailable = isAvailable
    
//     await menuItem.save()
//     res.status(200).json(menuItem)
// }