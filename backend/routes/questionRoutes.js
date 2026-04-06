const express = require("express");
const router = express.Router();
const Question = require("../models/Question");

// GET all questions
router.get("/all", async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(questions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ADD question
router.post("/add", async (req, res) => {
    try {
        const { question, option1, option2, option3, option4, correctAnswer } = req.body;
        const newQuestion = new Question({ question, option1, option2, option3, option4, correctAnswer });
        await newQuestion.save();
        res.json({ message: "Question Added Successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE question by ID
router.delete("/delete/:id", async (req, res) => {
    try {
        const questionId = req.params.id;
        const deletedQuestion = await Question.findByIdAndDelete(questionId);
        if (!deletedQuestion) return res.status(404).json({ message: "Question not found" });
        res.json({ message: "Question Deleted Successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Questions by Exam
app.get("/api/questions/:examId", async (req, res) => {
  try {
    const questions = await Question.find({
      examId: req.params.examId
    });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Optional: Add sample questions
router.get("/add-sample", async (req, res) => {
    try {
        await Question.insertMany([
            {
                question: "What is 2 + 2?",
                option1: "2",
                option2: "3",
                option3: "4",
                option4: "5",
                correctAnswer: "4"
            },
            {
                question: "Capital of India?",
                option1: "Mumbai",
                option2: "Delhi",
                option3: "Kolkata",
                option4: "Chennai",
                correctAnswer: "Delhi"
            }
        ]);
        res.json({ message: "Sample Questions Added" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
