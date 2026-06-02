const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "akhuttrips_super_secret_key";

// ─── DATABASE ────────────────────────────────────────────────────────────────
const dbURI = process.env.MONGODB_URI; 

mongoose
  .connect(dbURI)
  .then(() => console.log('✓ Connected to MongoDB Atlas'))
  .catch((err) => console.error('✗ DB connection failed:', err));


// ─── MODELS ──────────────────────────────────────────────────────────────────
// upgraded user model for auth
const User = mongoose.model(
  'User',
  new mongoose.Schema({ 
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, lowercase: true },
    age: { type: Number, required: true, min: 17 },
    password: { type: String, required: true },
    passwordHint: { type: String, required: true }
  }, { timestamps: true })
);

const Trip = mongoose.model(
  'Trip',
  new mongoose.Schema({ title: { type: String, required: true } }, { timestamps: true })
);

const Expense = mongoose.model(
  'Expense',
  new mongoose.Schema(
    {
      description: { type: String, required: true },
      amount:      { type: Number, required: true },
      payer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      trip:        { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    },
    { timestamps: true }
  )
);

const Itinerary = mongoose.model(
  'Itinerary',
  new mongoose.Schema(
    {
      event: { type: String, required: true },
      time:  { type: String },
      trip:  { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    },
    { timestamps: true }
  )
);

// ─── USER ROUTES (AUTH) ──────────────────────────────────────────────────────
app.post('/api/users/register', async (req, res) => {
  try {
    const { name, username, age, password, passwordHint } = req.body;
    
    if (age < 17) return res.status(400).json({ error: "you must be older than 16 to use this app." });
    
    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) return res.status(400).json({ error: "username is already taken." });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name, username: username.toLowerCase(), age, password: hashedPassword, passwordHint
    });

    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: "30d" });
    res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, username: newUser.username } });
  } catch (e) { 
    res.status(500).json({ error: "server error during registration." }); 
  }
});

app.post('/api/users/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) return res.status(400).json({ error: "account not found. check your username." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: `incorrect password. hint: ${user.passwordHint}` });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "30d" });
    res.status(200).json({ token, user: { id: user._id, name: user.name, username: user.username } });
  } catch (e) { 
    res.status(500).json({ error: "server error during login." }); 
  }
});

app.get('/api/users', async (req, res) => {
  try { res.json(await User.find().select('-password -passwordHint')); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Expense.deleteMany({ payer: req.params.id });
    res.sendStatus(200);
  }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── TRIP ROUTES ─────────────────────────────────────────────────────────────
app.get('/api/trips', async (req, res) => {
  try { res.json(await Trip.find().sort({ createdAt: -1 })); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/trips/add', async (req, res) => {
  try { res.status(201).json(await Trip.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/api/trips/:id', async (req, res) => {
  try {
    await Trip.findByIdAndDelete(req.params.id);
    await Expense.deleteMany({ trip: req.params.id });
    await Itinerary.deleteMany({ trip: req.params.id });
    res.sendStatus(200);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── EXPENSE ROUTES ──────────────────────────────────────────────────────────
app.get('/api/expenses/trip/:id', async (req, res) => {
  try {
    res.json(
      await Expense.find({ trip: req.params.id })
        .populate('payer')
        .sort({ createdAt: -1 })
    );
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/expenses/add', async (req, res) => {
  try { res.status(201).json(await Expense.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try { await Expense.findByIdAndDelete(req.params.id); res.sendStatus(200); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ITINERARY ROUTES ────────────────────────────────────────────────────────
app.get('/api/itinerary/trip/:id', async (req, res) => {
  try {
    res.json(
      await Itinerary.find({ trip: req.params.id }).sort({ createdAt: 1 })
    );
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/itinerary/add', async (req, res) => {
  try { res.status(201).json(await Itinerary.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/api/itinerary/:id', async (req, res) => {
  try { await Itinerary.findByIdAndDelete(req.params.id); res.sendStatus(200); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── FRONTEND DEPLOYMENT ─────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../frontend/build')));

app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

// ─── START ───────────────────────────────────────────────────────────────────
app.listen(5000, () => console.log('✓ Server running on port 5000'));