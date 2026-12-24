import { body, param, query, validationResult } from 'express-validator';

// 1. Shared validation error handler
export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: errors.array()[0].msg,
        });
    }
    next();
};

// 2. Shared reusable validators
const DRIVER_VEHICLES = ['motorbike', 'tuktuk', 'car'];

export const paginationValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Invalid page number')
        .toInt(),

    query('limit')
        .optional()
        .isInt({min: 1, max: 100 })
        .withMessage('Invalid limit number')
        .toInt(),
];

// Reusable factory for :id, :restaurantID, etc.
export const objectIDParamValidator = (
    paramName = 'id',
    message = 'Invalid id'
) => [
    param(paramName)
        .isMongoId()
        .withMessage(message),
];

export const requiredStringBody = (field, label = field) =>
    body(field)
        .exists({ values: 'null' })
        .withMessage(`${label} is required`)
        .bail()
        .isString()
        .withMessage(`${label} must be a string`)
        .bail()
        .trim()
        .notEmpty()
        .withMessage(`${label} is required`);

export const requiredObjectIdBody = (field, label = field) =>
    body(field)
        .exists({ values: 'null' })
        .withMessage(`${label} is required`)
        .bail()
        .isMongoId()
        .withMessage(`Invalid ${label.toLowerCase()} id`);

export const optionalStringBody = (field, label = field) =>
    body(field)
        .optional()
        .isString()
        .withMessage(`${label} must be a string`)
        .bail()
        .trim()
        .notEmpty()
        .withMessage(`${label} cannot be empty`);

export const optionalBooleanBody = (field) =>
    body(field)
        .optional()
        .isBoolean({ strict: true })
        .withMessage(`${field} must be true or false`);

// 3. Driver validators
export const getDriversValidator = [
    query('vehicle')
        .optional()
        .isIn(DRIVER_VEHICLES)
        .withMessage('Invalid vehicle'),

    query('isAvailable')
        .optional()
        .isIn(['true', 'false'])
        .withMessage('Invalid isAvailable value')
        .toBoolean(),
];

export const createDriverValidator = [
    requiredStringBody('name', 'Name'),
    requiredStringBody('phone', 'Phone'),

    body('vehicle')
        .exists({ values: 'null' })
        .withMessage('Vehicle is required')
        .bail()
        .isIn(DRIVER_VEHICLES)
        .withMessage('Invalid vehicle'),

    optionalBooleanBody('isAvailable'),
];

export const updateDriverValidator = [
    optionalStringBody('name', 'Name'),
    optionalStringBody('phone', 'Phone'),

    body('vehicle')
        .optional()
        .isIn(DRIVER_VEHICLES)
        .withMessage('Invalid vehicle'),

    optionalBooleanBody('isAvailable'),
];

export const assignDriverValidator = [
    requiredObjectIdBody('driver', 'Driver'),
];