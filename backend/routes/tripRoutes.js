const express = require("express");
const router = express.Router();
const Trip = require("../models/Trip");

// create a new trip
router.post("/add", async (req, res) => {
  try {
    const newTrip = new Trip(req.body);
    const savedTrip = await newTrip.save();
    res.status(201).json(savedTrip);
  } catch (error) {
    res.status(500).json({ error: "failed to add trip" });
  }
});

// get all trips
router.get("/", async (req, res) => {
  try {
    const trips = await Trip.find().populate("members", "name email");
    res.status(200).json(trips);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch trips" });
  }
});

module.exports = router;