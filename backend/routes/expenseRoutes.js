const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");

// add a new expense
router.post("/add", async (req, res) => {
  try {
    const newExpense = new Expense(req.body);
    const savedExpense = await newExpense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(500).json({ error: "failed to add expense" });
  }
});

// get all expenses for a specific trip
router.get("/trip/:tripId", async (req, res) => {
  try {
    const expenses = await Expense.find({ trip: req.params.tripId })
      .populate("payer", "name")
      .populate("participants", "name");
    res.status(200).json(expenses);
  } catch (error) {
    res.status(500).json({ error: "failed to fetch expenses" });
  }
});

module.exports = router;