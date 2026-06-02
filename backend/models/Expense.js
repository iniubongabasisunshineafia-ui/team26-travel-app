const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  description: { 
    type: String, 
    required: true 
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0 
  },
  // who actually paid the bill
  payer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  }, 
  // which trip this expense is linked to
  trip: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Trip", 
    required: true 
  }, 
  // the group of people splitting this specific bill
  participants: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  }] 
}, { timestamps: true });

module.exports = mongoose.model("Expense", expenseSchema);