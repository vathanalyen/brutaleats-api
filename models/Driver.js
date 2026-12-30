// TODO: write the schema and model for Driver.
// See Part 2 (Data models) on the assignment page.
import mongoose from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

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

driverSchema.plugin(mongoosePaginate);

export const driverModel = mongoose.model('Driver', driverSchema);