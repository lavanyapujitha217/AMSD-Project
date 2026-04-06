const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Models
const Exam = require("./models/Exam");
const Question = require("./models/Question");
const Result = require("./models/Result");
const User = require("./models/User");

/* ===============================
   CONNECT TO MONGODB
================================ */

mongoose.connect("mongodb://127.0.0.1:27017/online_exam")
  .then(() => {
    console.log("✅ MongoDB Connected");
    createAdmin();
  })
  .catch(err => console.log(err));

/* ===============================
   SERVE FRONTEND FILES
================================ */
const path = require("path");
app.use(express.static(path.join(__dirname, "../frontend")));

// Serve index.html for root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

/* ===============================
   AUTH ROUTES
================================ */

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = new User({
      name,
      email,
      password,
      role: "student"
    });

    await user.save();
    res.json({ message: "User registered successfully", userId: user._id });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) {
      return res.status(400).json({ message: "Invalid Credentials" });
    }

    res.json({
      message: "Login Successful",
      role: user.role,
      name: user.name,
      userId: user._id
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   EXAM ROUTES
================================ */

// Add Exam
app.post("/api/exams/add", async (req, res) => {
  try {
    const { name, duration, totalMarks } = req.body;

    const exam = new Exam({ name, duration, totalMarks });
    await exam.save();

    res.json({ message: "Exam created successfully", examId: exam._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Exams
app.get("/api/exams", async (req, res) => {
  try {
    const exams = await Exam.find().sort({ createdAt: -1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Single Exam
app.get("/api/exams/:id", async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }
    res.json(exam);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Exam
app.delete("/api/exams/:id", async (req, res) => {
  try {
    await Exam.findByIdAndDelete(req.params.id);
    await Question.deleteMany({ examId: req.params.id });
    res.json({ message: "Exam deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   QUESTION ROUTES
================================ */

// Add Question
app.post("/api/questions/add", async (req, res) => {
  try {
    const { examId, question, options, correctAnswer } = req.body;

    const newQuestion = new Question({
      examId: new mongoose.Types.ObjectId(examId),
      question,
      options,
      correctAnswer
    });

    await newQuestion.save();

    res.json({ message: "Question added successfully", questionId: newQuestion._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Questions for an Exam
app.get("/api/questions/:examId", async (req, res) => {
  try {
    const examId = new mongoose.Types.ObjectId(req.params.examId);
    
    const questions = await Question.find({ examId });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Question
app.delete("/api/questions/:id", async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: "Question deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Question Count for Exam
app.get("/api/questions/count/:examId", async (req, res) => {
  try {
    const count = await Question.countDocuments({ examId: req.params.examId });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   RESULT ROUTES
================================ */

// Save Result
app.post("/api/results/add", async (req, res) => {
  try {
    const { userId, examId, score, total, examName } = req.body;

    const result = new Result({
      userId: new mongoose.Types.ObjectId(userId),
      examId: new mongoose.Types.ObjectId(examId),
      examName,
      score,
      total
    });

    await result.save();

    res.json({ message: "Result saved successfully", resultId: result._id });
  } catch (error) {
    console.error("Error saving result:", error);
    res.status(500).json({ error: error.message });
  }
});

// Get All Results (Admin)
app.get("/api/results", async (req, res) => {
  try {
    const results = await Result.find()
      .populate("userId", "name email")
      .sort({ date: -1 });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Results by User
app.get("/api/results/user/:userId", async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);
    const results = await Result.find({ userId })
      .sort({ date: -1 });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if user has already attempted exam
app.get("/api/results/check/:userId/:examId", async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.params.userId);
    const examId = new mongoose.Types.ObjectId(req.params.examId);
    
    const existingResult = await Result.findOne({ userId, examId });
    
    if (existingResult) {
      return res.json({ attempted: true, score: existingResult.score, total: existingResult.total });
    }
    
    res.json({ attempted: false });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ===============================
   CREATE ADMIN (AUTO)
================================ */

const createAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });

    if (!existingAdmin) {
      await User.create({
        name: "Admin",
        email: "admin@gmail.com",
        password: "1234",
        role: "admin"
      });

      console.log("✅ Admin Created Successfully");
    } else {
      console.log("⚡ Admin Already Exists");
    }
  } catch (error) {
    console.log(error);
  }
};

/* ===============================
   SERVER START
================================ */

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`\n📱 Frontend URL: http://localhost:${PORT}`);
  console.log(`🔗 Open in browser to access the Online Exam Application\n`);
});
