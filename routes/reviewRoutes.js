// TODO: create the router. See Part 7, endpoints 16-20.
import express from 'express';
import { 
    getRestaurantReviews, createReview,
} from '../controllers/reviewController.js';

const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.get('/', getRestaurantReviews);
reviewRouter.post('/', createReview);

export default reviewRouter;