const express = require("express");
const router = express.Router();
const Result = require("../models/Result");

// Save Result
app.post("/api/results/add", async (req, res) => {
  try {
    const { studentName, examId, score, totalQuestions } = req.body;

    const result = new Result({
      studentName,
      examId,
      score,
      totalQuestions
    });

    await result.save();

    res.json({ message: "Result saved successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Results (with exam name)
app.get("/api/results", async (req, res) => {
  try {
    const results = await Result.find()
      .populate("examId", "name");

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;
