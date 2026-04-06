const express = require("express");
const router = express.Router();
const Question = require("../models/Question");
// Add Exam
app.post("/api/exams/add", async (req, res) => {
  try {
    const { name, duration, totalMarks } = req.body;

    const exam = new Exam({ name, duration, totalMarks });
    await exam.save();

    res.json({ message: "Exam created successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Exams
app.get("/api/exams", async (req, res) => {
  try {
    const exams = await Exam.find();
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

