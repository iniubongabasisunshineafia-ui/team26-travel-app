const express = require("express");
const router = express.Router();
const User = require("../models/User"); // this pulls in the blueprint you just made

// route 1: add a new user to the database
router.post("/add", async (req, res) => {
  try {
    const newUser = new User(req.body);
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(500).json({ error: "failed to add user" });
  }
});

// route 2: get a list of all users
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch users" });
  }
});

module.exports = router;