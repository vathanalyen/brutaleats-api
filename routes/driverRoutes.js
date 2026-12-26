// TODO: create the router. See Part 8, endpoints 21-25.
import express from 'express';
import {
    getAllDrivers,
    createDriver,
    updateDriver,
    deleteDriver,
} from '../controllers/driverController.js';
import {
    paginationValidator,
    objectIDParamValidator,
    handleValidationErrors,
    getDriversValidator,
    createDriverValidator,
    updateDriverValidator,
} from '../middleware/validator.js';

const driverRouter = express.Router();

driverRouter.get(
    '/',
    paginationValidator,
    getDriversValidator,
    handleValidationErrors,
    getAllDrivers
);

driverRouter.post(
    '/',
    createDriverValidator,
    handleValidationErrors,
    createDriver
);

driverRouter.patch(
    '/:id',
    objectIDParamValidator(),
    updateDriverValidator,
    handleValidationErrors,
    updateDriver
);

driverRouter.delete(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    deleteDriver
);

export default driverRouter;