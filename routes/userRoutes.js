const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// REGISTER USER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

res.json({
  message: "Login successful",
  token,
  user,
});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PROTECTED TEST ROUTE
router.get("/profile", protect, async (req, res) => {
  res.json({
    message: "Access granted",
    user: req.user,
  });
});

// ADMIN ONLY ROUTE
router.get("/admin", protect, authorizeRoles("admin"), (req, res) => {
  res.json({
    message: "Welcome Admin",
  });
});

// APPLY FOR ORGANIZER
router.post("/apply-organizer", protect, async (req, res) => {
  try {
    const { bio } = req.body;

    const user = await User.findById(req.user.id);

    user.organizerStatus = "pending";
    user.bio = bio;

    await user.save();

    res.json({ message: "Organizer application submitted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET ALL PENDING ORGANIZER REQUESTS (ADMIN)
router.get(
  "/organizer-requests",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    const users = await User.find({ organizerStatus: "pending" });
    res.json(users);
  }
);

// APPROVE ORGANIZER
router.post(
  "/approve-organizer/:id",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    const user = await User.findById(req.params.id);

    user.organizerStatus = "approved";
    user.role = "organizer";

    await user.save();

    res.json({ message: "Organizer approved" });
  }
);

module.exports = router;