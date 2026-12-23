// TODO: create the router. See Part 7, endpoints 16-20.
import express from 'express';
import { 
    getRestaurantReviews,
    createReview,
    getReviewByID,
    updateReview,
    deleteReview,
} from '../controllers/reviewController.js';

const reviewRouter = express.Router({ mergeParams: true });

reviewRouter.get('/', getRestaurantReviews);
reviewRouter.post('/', createReview);

export const standaloneReviewRouter = express.Router();

standaloneReviewRouter.get('/:id', getReviewByID);
standaloneReviewRouter.patch('/:id', updateReview);
standaloneReviewRouter.delete('/:id', deleteReview);

export default reviewRouter;