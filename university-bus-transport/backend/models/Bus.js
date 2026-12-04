
const mongoose = require("mongoose");

const busSchema = new mongoose.Schema({
    busNumber: {
        type: String,
        required: true,
        unique: true
    },
    busName: {
        type: String,
        required: true
    },
    registrationNumber: {
        type: String,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    driverName: {
        type: String,
        required: true
    },
    route: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Bus", busSchema);
