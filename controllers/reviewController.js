// TODO: write the controller functions. See Part 7, endpoints 16-20.
import mongoose from 'mongoose';
import { reviewModel } from '../models/Review.js';
import { restaurantModel } from '../models/Restaurant.js';

export const getRestaurantReviews = async (req, res) => {
    const { restaurantId } = req.params;
    const { rating, sort, page = '1', limit = '10' } = req.query;

    if (!mongoose.isValidObjectId(restaurantId)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        });
    }

    const filter = { restaurant: restaurantId };

    if (rating !== undefined) {
        const ratingNum = Number(rating);
        if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
            return res.status(400).json({
                success: false,
                error: 'Rating must be from 1 to 5',
            });
        }
        filter.rating = ratingNum;
    }

    const sortOptions = {
        rating: { rating: 1 },
        '-rating': { rating: -1 },
    };

    let sortBy = { createdAt: -1 };
    if (sort !== undefined) {
        if (!sortOptions[sort]) {
            return res.status(400).json({
                success: false,
                error: 'Invalid sort option',
            });
        }
        sortBy = sortOptions[sort];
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

    const existingRestaurant = await restaurantModel.findById(restaurantId);
    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    const result = await reviewModel.paginate(filter, {
        page: pageNum,
        limit: limitNum,
        sort: sortBy,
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

export const recalculateRestaurantRating = async (restaurantId) => {
    const reviews = await reviewModel
        .find({ restaurant: restaurantId })
        .select('rating');

    let newRating = 0;
    if (reviews.length > 0) {
        const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
        const average = sum / reviews.length;
        newRating = Math.round(average * 10) / 10;
    }

    await restaurantModel.findByIdAndUpdate(restaurantId, {
        rating: newRating,
    });
};

export const createReview = async (req, res) => {
    const { restaurantId } = req.params;
    const { customerName, rating, comment } = req.body ?? {};

    if (!mongoose.isValidObjectId(restaurantId)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid restaurant ID',
        });
    }

    const existingRestaurant = await restaurantModel.findById(restaurantId);
    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    let review;
    try {
        review = await reviewModel.create({
            restaurant: restaurantId,
            customerName,
            rating,
            comment,
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                error: err.message,
            });
        }
        throw err;
    }

    await recalculateRestaurantRating(restaurantId);

    res.status(201).json({
        success: true,
        data: review,
    });
};

export const getReviewByID = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    const review = await reviewModel
        .findById(id)
        .populate('restaurant', 'name');

    if (!review) {
        return res.status(404).json({
            success: false,
            error: 'Review not found',
        });
    }

    res.status(200).json({
        success: true,
        data: review,
    });
};

export const updateReview = async (req, res) => {
    const { id } = req.params;
    const { rating, comment } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    const review = await reviewModel.findById(id);
    
    if (!review) {
        return res.status(404).json({
            success: false,
            error: 'Review not found',
        });
    }

    if (rating !== undefined) {
        review.rating = rating;
    }

    if (comment !== undefined) {
        review.comment = comment;
    }

    try {
        await review.save();
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                error: err.message,
            });
        }
        throw err;
    }

    await recalculateRestaurantRating(review.restaurant);

    res.status(200).json({
        success: true,
        data: review,
    });
};

export const deleteReview = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid id',
        });
    }

    const review = await reviewModel.findByIdAndDelete(id);

    if (!review) {
        return res.status(404).json({
            success: false,
            error: 'Review not found',
        });
    }

    await recalculateRestaurantRating(review.restaurant);

    res.status(200).json({
        success: true,
        message: 'Review deleted',
    });
};