
const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
    driverName: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    licenseNumber: {
        type: String,
        required: true,
        unique: true
    },
    address: {
        type: String,
        required: true
    },
    experience: {
        type: Number,
        required: true
    },
    assignedBus: {
        type: String,
        default: "Not Assigned"
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Driver", driverSchema);
