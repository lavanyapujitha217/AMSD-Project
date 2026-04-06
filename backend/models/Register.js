app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const newUser = new User({
      name,
      email,
      password,
      role: "student"
    });

    await newUser.save();

    res.json({ message: "Registered Successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
