const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  documentName: {
    type: String,
    required: true
  },
  documentType: {
    type: String,
    required: true
  },
  relatedTo: {
    type: String,
    enum: ["Bus", "Driver"],
    required: true
  },
  relatedId: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ["Valid", "Expired", "Pending"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Document", documentSchema);