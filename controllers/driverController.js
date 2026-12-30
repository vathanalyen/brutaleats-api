// TODO: write the controller functions. See Part 8, endpoints 21-25.
import { matchedData } from 'express-validator';
import { driverModel } from '../models/Driver.js';
import { orderModel } from '../models/Order.js';

export const getAllDrivers = async (req, res) => {
    const {
        vehicle,
        isAvailable,
        page = 1,
        limit = 10,
    } = matchedData(req, { locations: ['query'] });

    const filter = {};

    if (vehicle !== undefined) {
        filter.vehicle = vehicle;
    }

    if (isAvailable !== undefined) {
        filter.isAvailable = isAvailable;
    }

    const result = await driverModel.paginate(filter, {
        page,
        limit,
        sort: { createdAt: -1 },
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

export const createDriver = async (req, res) => {
    const data = matchedData(req, { locations: ['body']});

    const driver = await driverModel.create(data);

    res.status(201).json({
        success: true,
        data: driver,
    });
};

export const updateDriver = async (req, res) => {
    const { id } = req.params;
    const updates = matchedData(req, { locations: ['body'] });

    const driver = await driverModel.findById(id);

    if(!driver) {
        return res.status(404).json({
            success: false,
            error: 'Driver not found',
        });
    }

    if (updates.isAvailable === true) {
        const activeOrder = await orderModel.exists({
            driver: driver._id,
            status: { $in: ['pending', 'preparing']},
        });

        if (activeOrder) {
            return res.status(400).json({
                success: false,
                error: 'This driver still has an active order',
            });
        }
    }

    Object.assign(driver, updates);
    await driver.save();

    res.status(200).json({
        success: true,
        data: driver,
    });
};

export const deleteDriver = async (req, res) => {
    const { id } = req.params;

    const driver = await driverModel.findById(id);

    if (!driver) {
        return res.status(404).json({
            success: false,
            error: 'Driver not found',
        });
    }

    const activeOrder = await orderModel.exists({
        driver: driver._id,
        status: { $in: ['pending', 'preparing'] },
    });

    if (activeOrder) {
        return res.status(400).json({
            success: false,
            error: 'This driver still has an active order',
        });
    }

    await driver.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Driver deleted',
    });
};