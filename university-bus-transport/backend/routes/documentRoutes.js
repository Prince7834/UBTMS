
const express = require("express");
const router = express.Router();
const Document = require("../models/Document");

// Add Document
router.post("/", async (req, res) => {
  try {
    const document = new Document(req.body);
    await document.save();
    res.status(201).json({
      message: "Document added successfully",
      document
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get All Documents
router.get("/", async (req, res) => {
  try {
    const documents = await Document.find();
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Document
router.put("/:id", async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json({ message: "Document updated successfully", document });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete Document
router.delete("/:id", async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
