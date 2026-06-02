const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  destination: { 
    type: String, 
    required: true 
  },
  startDate: { 
    type: Date 
  },
  endDate: { 
    type: Date 
  },
  // this array links directly to the User models you just made
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  }] 
}, { timestamps: true });

module.exports = mongoose.model("Trip", tripSchema);