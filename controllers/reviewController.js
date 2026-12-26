// TODO: write the controller functions. See Part 7, endpoints 16-20.
import mongoose from 'mongoose';
import { matchedData } from 'express-validator';
import { reviewModel } from '../models/Review.js';
import { restaurantModel } from '../models/Restaurant.js';

export const getRestaurantReviews = async (req, res) => {
    const { restaurantId } = req.params;
    const {
        rating,
        sort,
        page = 1,
        limit = 10,
    } = matchedData(req, { locations: ['query'] });

    const existingRestaurant = await restaurantModel.findById(restaurantId);
    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    const filter = { restaurant: restaurantId };

    if (rating !== undefined) {
        filter.rating = Number(rating);
    }

    const sortOptions = {
        rating: { rating: 1 },
        '-rating': { rating: -1 },
    };

    const sortBy = sort ? sortOptions[sort] : { createdAt: -1 };

    const result = await reviewModel.paginate(filter, {
        page: Number(page),
        limit: Number(limit),
        sort: sortBy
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
    const { customerName, rating, comment } = matchedData(req, { locations: ['body'] });

    const existingRestaurant = await restaurantModel.findById(restaurantId);
    if (!existingRestaurant) {
        return res.status(404).json({
            success: false,
            error: 'Restaurant not found',
        });
    }

    const review = await reviewModel.create({
        restaurant: restaurantId,
        customerName,
        rating,
        comment,
    });

    await recalculateRestaurantRating(restaurantId);

    res.status(201).json({
        success: true,
        data: review,
    });
};

export const getReviewByID = async (req, res) => {
    const { id } = req.params;

    const review = await reviewModel
        .findById(id)
        .populate('restaurant', 'name')

    if (!review) {
        return res.status(404).json({
            success: false,
            error: 'Review not found'
        });
    }

    res.status(200).json({
        success: true,
        data: review,
    });
};

export const updateReview = async (req, res) => {
    const { id } = req.params;
    const { rating, comment } = matchedData(req, { locations: ['body'] });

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

    await review.save();

    if (rating !== undefined) {
        await recalculateRestaurantRating(review.restaurant);
    }

    res.status(200).json({
        success: true,
        data: review,
    });
};

export const deleteReview = async (req, res) => {
    const { id } = req.params;

    const review = await reviewModel.findByIdAndDelete(id);

    if (!review) {
        return res.status(404).json({
            success: false,
            error: 'Review not found'
        });
    }

    await recalculateRestaurantRating(review.restaurant);

    res.status(200).json({
        success: true,
        message: 'Review deleted',
    });
};