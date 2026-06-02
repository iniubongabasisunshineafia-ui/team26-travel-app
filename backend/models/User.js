const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  username: { 
    type: String, 
    required: true, 
    unique: true, // ensures no two people can claim the same username
    trim: true,
    lowercase: true 
  },
  age: { 
    type: Number, 
    required: true,
    min: [17, "You must be older than 16 to use this app"] // strict age restriction
  },
  password: { 
    type: String, 
    required: true 
  },
  passwordHint: {
    type: String,
    required: true // they must provide a hint to help them remember
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);