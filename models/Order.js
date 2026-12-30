// TODO: write the schema and model for Order (and the embedded OrderItem).
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

// 1. Embedded OrderItem schema (no _id)
const orderItemSchema = new mongoose.Schema({
    menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
        validate: {
            validator: Number.isInteger,
            message: 'Quantity must be a whole number',
        },
    },
}, {
    _id: false // Matches "embedded, no _id"
})

// 2. Order schema
const orderSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true,
    },
    customerPhone: {
        type: String,
        required: true,
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Restaurant',
        required: true,
    },
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Driver',
    },
    items: {
        type: [orderItemSchema],
        required: [true, 'Order needs at least one item'],
        validate: {
            validator: (arr) => Array.isArray(arr) && arr.length > 0,
            message: 'Order needs at least one item',
        },
    },
    total: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'preparing', 'delivered', 'cancelled'],
        default: 'pending',
    },
}, {
    timestamps: true,
});

orderSchema.plugin(mongoosePaginate);

export const orderModel = mongoose.model('Order', orderSchema);