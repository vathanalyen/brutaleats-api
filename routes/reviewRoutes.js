// TODO: create the router. See Part 7, endpoints 16-20.
import express from 'express';
import { 
    getRestaurantReviews,
    createReview,
    getReviewByID,
    updateReview,
    deleteReview,
} from '../controllers/reviewController.js';
import {
    createReviewValidator,
    getRestaurantReviewsValidator,
    handleValidationErrors,
    objectIDParamValidator,
    paginationValidator,
    updateReviewValidator
} from '../middleware/validator.js';

const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.get(
    '/',
    objectIDParamValidator('restaurantId'),
    paginationValidator,
    getRestaurantReviewsValidator,
    handleValidationErrors,
    getRestaurantReviews
);

reviewRouter.post(
    '/',
    objectIDParamValidator('restaurantId'),
    createReviewValidator,
    handleValidationErrors,
    createReview
);

export const standaloneReviewRouter = express.Router();

standaloneReviewRouter.get(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    getReviewByID
);

standaloneReviewRouter.patch(
    '/:id',
    objectIDParamValidator(),
    updateReviewValidator,
    handleValidationErrors,
    updateReview
);

standaloneReviewRouter.delete(
    '/:id',
    objectIDParamValidator(),
    handleValidationErrors,
    deleteReview
);

export default reviewRouter;