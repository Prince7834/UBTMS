
const express = require("express");
const router = express.Router();
const Driver = require("../models/Driver");

// Add Driver
router.post("/", async (req, res) => {
    try {
        const driver = new Driver(req.body);
        await driver.save();

        res.status(201).json({
            message: "Driver added successfully",
            driver
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get All Drivers
router.get("/", async (req, res) => {
    try {
        const drivers = await Driver.find();
        res.json(drivers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update Driver
router.put("/:id", async (req, res) => {
    try {
        const driver = await Driver.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!driver) {
            return res.status(404).json({ message: "Driver not found" });
        }

        res.json({ message: "Driver updated successfully", driver });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete Driver
router.delete("/:id", async (req, res) => {
    try {
        const driver = await Driver.findByIdAndDelete(req.params.id);

        if (!driver) {
            return res.status(404).json({ message: "Driver not found" });
        }

        res.json({ message: "Driver deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;