// TODO: write the controller functions. See Part 6, endpoints 11-15.
import mongoose, { syncIndexes } from 'mongoose';
import { orderModel } from '../models/Order.js';
import { restaurantModel } from '../models/Restaurant.js';
import { menuItemModel } from '../models/MenuItem.js';
import { matchedData } from 'express-validator';
import { driverModel } from '../models/Driver.js';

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

export const getAllOrders = async (req, res) => {
    const { status, customerPhone, restaurant, page = '1', limit = '10' } = req.query;

    const filter = {};

    const validStatuses = ['pending', 'preparing', 'delivered', 'cancelled'];
    if (status !== undefined) {
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status',
            });
        }
        filter.status = status;
    }

    if (customerPhone !== undefined) {
        filter.customerPhone = customerPhone;
    }

    if (restaurant !== undefined) {
        if (!mongoose.isValidObjectId(restaurant)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid restaurant ID',
            });
        }
        filter.restaurant = restaurant;
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (!Number.isInteger(pageNum) || pageNum < 1) {
        return res.status(400).json({
            success: false,
            error: 'Invalid page number',
        });
    }

    if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({
            success: false,
            error: 'Invalid limit number',
        });
    }

    const populate = [{ path: 'restaurant', select: 'name phone' }];
    if (mongoose.models.Driver) {
        populate.push({ path: 'driver', select: 'name phone' });
    }

    const result = await orderModel.paginate(filter, {
        page: pageNum,
        limit: limitNum,
        sort: { createdAt: -1 },
        populate,
    });

    res.status(200).json({
        success: true,
        data: result.docs,
        pagination: {
            page: result.page,
            limit: result.limit,
            total: result.totalDocs,
            totalPages: result.totalPages,
            hasNextPage: result.hasNextPage,
            hasPrevPage: result.hasPrevPage,
        },
    });
};

export const getOrderByID = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    let query = orderModel
        .findById(id)
        .populate('restaurant', 'name phone');

    if (mongoose.models.Driver) {
        query = query.populate('driver', 'name phone');
    }

    const order = await query;

    if (!order) {
        return res.status(404).json({
            success: false,
            error: 'Order not found',
        });
    }

    res.status(200).json({
        success: true,
        data: order,
    });
};

export const updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    const validStatuses = ['pending', 'preparing', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid status',
        });
    }

    const order = await orderModel.findById(id);

    if (!order) {
        return res.status(404).json({
            success: false,
            error: 'Order not found',
        });
    }

    const allowedTransitions = {
        pending: ['preparing', 'cancelled'],
        preparing: ['delivered', 'cancelled'],
        delivered: [],
        cancelled: [],
    };

    if (!allowedTransitions[order.status].includes(status)) {
        return res.status(400).json({
            success: false,
            error: `Cannot change status from ${order.status} to ${status}`,
        });
    }

    order.status = status;
    await order.save();

    if ((status === 'delivered' || status === 'cancelled') && order.driver && mongoose.models.Driver) {
        await mongoose.models.Driver.findByIdAndUpdate(order.driver, {
            isAvailable: true,
        });
    }

    res.status(200).json({
        success: true,
        data: order,
    });
}

export const deleteOrder = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    const order = await orderModel.findById(id);

    if (!order) {
        return res.status(404).json({
            success: false,
            error: 'Order not found',
        });
    }

    if (order.status !== 'pending' && order.status !== 'cancelled') {
        return res.status(400).json({
            success: false,
            error: 'Only pending or cancelled orders can be deleted',
        });
    }

    if (order.status === 'pending' && order.driver && mongoose.models.Driver) {
        await mongoose.models.Driver.findByIdAndUpdate(order.driver, {
            isAvailable: true,
        });
    }

    await order.deleteOne();

    res.status(204).send();
};


export const assignDriver = async (req, res) => {
    const { id } = req.params;
    const { driver: driverId } = matchedData(req, { locations: ['body'] });

    const order = await orderModel.findById(id);

    if (!order) {
        return res.status(404).json({
            success: false,
            error: 'Order not found',
        });
    }

    if (!['pending', 'preparing'].includes(order.status)) {
        return res.status(400).json({
            success: false,
            error: 'Order must be pending or preparing',
        });
    }

    if (order.driver) {
        return res.status(400).json({
            success: false,
            error: 'This order already has a driver',
        });
    }

    const driver = await driverModel.findById(driverId);

    if (!driver) {
        return res.status(404).json({
            success: false,
            error: 'Driver not found',
        });
    }

    if (!driver.isAvailable) {
        return res.status(400).json({
            success: false,
            error: 'Driver is not available',
        });
    }

    order.driver = driver._id;
    driver.isAvailable = false;

    await order.save();
    await driver.save();

    await order.populate('driver', 'name phone');

    res.status(200).json({
        success: true,
        data: order,
    });
};