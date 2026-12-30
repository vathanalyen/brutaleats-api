// TODO: create the router. See Part 4, endpoints 1-5.
import express from 'express';
import {
    paginationValidator,
    getRestaurantsValidator,
    handleValidationErrors,
    objectIDParamValidator,
    createRestaurantValidator,
    updateRestaurantValidator,
} from '../middleware/validator.js';
import {
    getAllRestaurants,
    getRestaurantByID,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
} from '../controllers/restaurantController.js';

const restaurantRouter = express.Router();

restaurantRouter.get(
    '/',
    paginationValidator,
    getRestaurantsValidator,
    handleValidationErrors,
    getAllRestaurants
);

restaurantRouter.get(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    getRestaurantByID
);

restaurantRouter.post(
    '/',
    createRestaurantValidator,
    handleValidationErrors,
    createRestaurant
);

restaurantRouter.put(
    '/:id',
    objectIDParamValidator(),
    updateRestaurantValidator,
    handleValidationErrors,
    updateRestaurant
);

restaurantRouter.delete(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    deleteRestaurant
);

export default restaurantRouter;