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
export const RESTAURANT_CATEGORIES = ['khmer', 'chinese', 'fast-food', 'drinks', 'other'];
const RESTAURANT_SORTS = ['rating', '-rating', 'name'];

const MENU_ITEM_SORTS = ['price', '-price'];

const ORDER_STATUSES = ['pending', 'preparing', 'delivered', 'cancelled'];

const REVIEW_SORT_OPTIONS = ['rating', '-rating'];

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


// Restaurant validators
export const getRestaurantsValidator = [
    query('category')
        .optional()
        .isIn(RESTAURANT_CATEGORIES)
        .withMessage(`Invalid category. Must be one of: ${RESTAURANT_CATEGORIES.join(', ')}`),
    
        query('search')
        .optional()
        .isString()
        .withMessage('Search must be a string')
        .trim(),
    
    query('sort')
        .optional()
        .isIn(RESTAURANT_SORTS)
        .withMessage(`Invalid sort. Must be one of: ${RESTAURANT_SORTS.join(', ')}`),
];

export const createRestaurantValidator = [
    requiredStringBody('name', 'Name'),

    body('category')
        .exists({ values: 'null' })
        .withMessage('Category is required')
        .bail()
        .isIn(RESTAURANT_CATEGORIES)
        .withMessage(`Invalid category. Must be one of: ${RESTAURANT_CATEGORIES.join(', ')}`),

    requiredStringBody('address', 'Address'),
    optionalStringBody('phone', 'Phone'),
    optionalBooleanBody('isOpen'),
];

export const updateRestaurantValidator = [
    optionalStringBody('name', 'Name'),

    body('category')
        .optional()
        .isIn(RESTAURANT_CATEGORIES)
        .withMessage(`Invalid category. Must be one of: ${RESTAURANT_CATEGORIES.join(', ')}`),

    optionalStringBody('address', 'Address'),
    optionalStringBody('phone', 'Phone'),
    optionalBooleanBody('isOpen'),
];


// ItemMenu validators
export const getMenuItemsValidator = [
    query('restaurant')
        .optional()
        .isMongoId()
        .withMessage('Invalid restaurant ID'),

    query('minPrice')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('minPrice must be a non-negative number')
        .bail()
        .toFloat(),

    query('maxPrice')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('maxPrice must be a non-negative number')
        .bail()
        .toFloat()
        .custom((maxPrice, { req }) => {
            if (
                req.query.minPrice !== undefined &&
                String(req.query.minPrice).trim() !== ''
            ) {
                const minPrice = Number(req.query.minPrice);
                if (!Number.isNaN(minPrice) && minPrice > maxPrice) {
                    throw new Error('minPrice cannot be greater than maxPrice');
                }
            }
            return true;
        }),

    query('isAvailable')
        .optional()
        .isIn(['true', 'false'])
        .withMessage('isAvailable must be true or false')
        .bail()
        .toBoolean(),

    query('sort')
        .optional()
        .isIn(MENU_ITEM_SORTS)
        .withMessage(`Invalid sort. Must be one of: ${MENU_ITEM_SORTS.join(', ')}`),
];

export const createMenuItemValidator = [
    requiredStringBody('name', 'Name'),
    optionalStringBody('description', 'Description'),

    body('price')
        .exists({ values: 'null' })
        .withMessage('Price is required')
        .bail()
        .custom((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0.5)
        .withMessage('Price must be a number of at least 0.5'),

    body('restaurant')
        .exists({ values: 'null' })
        .withMessage('Restaurant is required')
        .bail()
        .isMongoId()
        .withMessage('Invalid restaurant ID'),

    optionalBooleanBody('isAvailable'),
];

export const updateMenuItemValidator = [
    body('restaurant')
        .not()
        .exists()
        .withMessage('Cannot change the restaurant of a menu item'),

    optionalStringBody('name', 'Name'),
    optionalStringBody('description', 'Description'),

    body('price')
        .optional()
        .custom((value) => typeof value === 'number' && Number.isFinite(value) && value >= 0.5)
        .withMessage('Price must be a number of at least 0.5'),

    optionalBooleanBody('isAvailable'),
];


// Order validators
export const createOrderValidator = [
    requiredStringBody('customerName', 'Customer name'),
    requiredStringBody('customerPhone', 'Customer phone'),

    body('restaurant')
        .exists({ values: 'null' })
        .withMessage('Restaurant is required')
        .bail()
        .isMongoId()
        .withMessage('Invalid restaurant ID'),

    body('items')
        .isArray({ min: 1 })
        .withMessage('Order needs at least one item'),

    body('items.*.menuItem')
        .exists({ values: 'null' })
        .withMessage('menu item is required')
        .bail()
        .isMongoId()
        .withMessage('Invalid menu item ID'),

    body('items.*.quantity')
        .exists({ values: 'null' })
        .withMessage('Quantity is required')
        .bail()
        .custom((value) => typeof value === 'number' && Number.isInteger(value) && value >= 1)
        .withMessage('Quantity must be a whole number of at least 1'),
];

export const getOrdersValidator = [
    query('status')
        .optional()
        .isIn(ORDER_STATUSES)
        .withMessage(`Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`),

    query('customerPhone')
        .optional()
        .isString()
        .withMessage('Customer phone must be a string')
        .bail()
        .trim()
        .notEmpty()
        .withMessage('Customer phone cannot be empty'),

    query('restaurant')
        .optional()
        .isMongoId()
        .withMessage('Invalid restaurant ID'),
];

export const updateOrderStatusValidator = [
    body('status')
        .exists({ values: 'null' })
        .withMessage('Status is required')
        .bail()
        .isString()
        .withMessage('Status must be a string')
        .bail()
        .isIn(ORDER_STATUSES)
        .withMessage(`Invalid status. Must be one of: ${ORDER_STATUSES.join(', ') }`),
];


// Review validators
export const getRestaurantReviewsValidator = [
    query('rating')
        .optional()
        .isString()
        .withMessage('Rating must be from 1 to 5')
        .bail()
        .isInt({ min: 1, max: 5 })
        .withMessage('Rating must be from 1 to 5'),

    query('sort')
        .optional()
        .isString()
        .withMessage('Sort must be a string')
        .bail()
        .isIn(REVIEW_SORT_OPTIONS)
        .withMessage(`Invalid sort option. Must be one of: ${REVIEW_SORT_OPTIONS.join(', ')}`),
];

export const createReviewValidator = [
    requiredStringBody('customerName', 'Customer Name'),

    body('rating')
        .exists({ values: 'null' })
        .withMessage('Rating is required')
        .bail()
        .custom((value) => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5)
        .withMessage('Rating must be a whole number from 1 to 5'),

    optionalStringBody('comment', 'Comment'),
];

export const updateReviewValidator = [
    body('rating')
        .optional()
        .custom((value) => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <=5)
        .withMessage('Rating must be a whole number from 1 to 5'),

    optionalStringBody('comment', 'Comment'),
];


// Driver validators
export const getDriversValidator = [
    query('vehicle')
        .optional()
        .isString()
        .withMessage('Invalid vehicle')
        .bail()
        .isIn(DRIVER_VEHICLES)
        .withMessage(`Invalid vehicle. Must be one of: ${DRIVER_VEHICLES.join(', ')}`),

    query('isAvailable')
        .optional()
        .isString()
        .withMessage('Invalid isAvailable value')
        .bail()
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
        .isString()
        .withMessage('Vehicle must be a string')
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
        .isString()
        .withMessage('Vehicle must be a string')
        .bail()
        .isIn(DRIVER_VEHICLES)
        .withMessage('Invalid vehicle'),

    optionalBooleanBody('isAvailable'),
];

export const assignDriverValidator = [
    requiredObjectIdBody('driver', 'Driver'),
];