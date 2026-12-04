
const express = require("express");
const router = express.Router();
const Bus = require("../models/Bus");

// Add New Bus
router.post("/", async (req, res) => {
    try {
        const bus = new Bus(req.body);
        await bus.save();

        res.status(201).json({
            message: "Bus added successfully",
            bus
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get All Buses
router.get("/", async (req, res) => {
    try {
        const buses = await Bus.find();
        res.json(buses);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Update Bus
router.put("/:id", async (req, res) => {
    try {
        const bus = await Bus.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!bus) {
            return res.status(404).json({
                message: "Bus not found"
            });
        }

        res.json({
            message: "Bus updated successfully",
            bus
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Delete Bus
router.delete("/:id", async (req, res) => {
    try {
        const bus = await Bus.findByIdAndDelete(req.params.id);

        if (!bus) {
            return res.status(404).json({
                message: "Bus not found"
            });
        }

        res.json({
            message: "Bus deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
