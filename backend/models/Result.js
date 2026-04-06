const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Exam",
    required: true
  },
  examName: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  percentage: {
    type: Number,
    default: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
});

// Calculate percentage before saving
resultSchema.pre("save", function() {
  if (this.total && this.total > 0) {
    this.percentage = parseFloat(((this.score / this.total) * 100).toFixed(2));
  } else {
    this.percentage = 0;
  }
});

module.exports = mongoose.model("Result", resultSchema);

