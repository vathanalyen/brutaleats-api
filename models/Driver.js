// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'monggose';

const driverSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true,
    },
    vehicle: {
        type: String,
        enum: ['motorbike', 'tuktuk', 'car'],
        required: true,
    },
    isAvailable: {
        type: Boolean,
        default: true,
    }
}, {
    timestamps: true
})

export const driverModel = mongoose.model('drivers', driverSchema)