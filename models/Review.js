// TODO: write the schema and model for Review.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    restaurantID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
    },
    customerName: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        min: [1, 'Rating must be from 1 to 5'],
        max: [5, 'Rating must be from 1 to 5'],
        required: true,
    },
    comment: {
        type: String,
        maxlength: 500,
    }
}, {
    timestamps: true
})

export const reviewModel = mongoose.model('Review', reviewSchema)