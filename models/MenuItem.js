// TODO: write the schema and model for MenuItem.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
    },
    price: {
        type: Number,
        required: true,
        min: [0.5, 'Price must be at least 0.5'],
    },
    restaurantID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    }
}, {
    timestamps: true
})

export const menuItemModel = mongoose.model('MenuItem', menuItemSchema)