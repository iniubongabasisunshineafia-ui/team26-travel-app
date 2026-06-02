const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// secret key to generate VIP passes (tokens). 
// (we will put a real one in render later, this fallback keeps it working right now)
const JWT_SECRET = process.env.JWT_SECRET || "akhuttrips_super_secret_key";

// ── ROUTE 1: REGISTER A NEW USER ─────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { name, username, age, password, passwordHint } = req.body;

    // 1. Enforce the age rule
    if (age < 17) {
      return res.status(400).json({ error: "You must be older than 16 to use this app." });
    }

    // 2. Check if username is already taken
    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: "Username is already taken." });
    }

    // 3. Encrypt the password so it's not saved as plain text
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Save the new user
    const newUser = new User({
      name,
      username: username.toLowerCase(),
      age,
      password: hashedPassword,
      passwordHint
    });

    const savedUser = await newUser.save();

    // 5. Create a token (VIP pass) so they are logged in immediately
    const token = jwt.sign({ id: savedUser._id }, JWT_SECRET, { expiresIn: "30d" });

    res.status(201).json({ 
      token, 
      user: { id: savedUser._id, name: savedUser.name, username: savedUser.username } 
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to register user." });
  }
});

// ── ROUTE 2: LOGIN AN EXISTING USER ──────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Find the user by username
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: "Account not found. Check your username." });
    }

    // 2. Check if the password matches the encrypted one
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Send back the hint if they get it wrong!
      return res.status(400).json({ 
        error: `Incorrect password. Hint: ${user.passwordHint}` 
      });
    }

    // 3. Create a token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });

    res.status(200).json({ 
      token, 
      user: { id: user._id, name: user.name, username: user.username } 
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to login." });
  }
});

// ── ROUTE 3: GET ALL USERS (Kept for your Dashboard Crew list) ───────────────
router.get("/", async (req, res) => {
  try {
    // We fetch everyone, but we specifically hide the passwords from the data
    const users = await User.find().select("-password -passwordHint");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users." });
  }
});

module.exports = router;