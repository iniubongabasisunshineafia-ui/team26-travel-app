const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // 1. Load the .env file

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// ─── DATABASE ────────────────────────────────────────────────────────────────
// 2. Use the variable from your .env file instead of the long string
const dbURI = process.env.MONGODB_URI; 

mongoose
  .connect(dbURI)
  .then(() => console.log('✓ Connected to MongoDB Atlas'))
  .catch((err) => console.error('✗ DB connection failed:', err));


// ─── MODELS ──────────────────────────────────────────────────────────────────
const User = mongoose.model(
  'User',
  new mongoose.Schema({ name: { type: String, required: true } })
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

// ─── USER ROUTES ─────────────────────────────────────────────────────────────
app.get('/api/users', async (req, res) => {
  try { res.json(await User.find()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/users/add', async (req, res) => {
  try { res.status(201).json(await User.create(req.body)); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    // Remove all expenses this person paid so debt math stays clean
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

const path = require('path');

// Serve static files from the React frontend build folder
app.use(express.static(path.join(__dirname, 'frontend/build')));

// Remove the app.get('(.*)', ...) block entirely and use this instead:
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/build', 'index.html'));
});

// serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend/build')));

// catch-all route: send any other requests to the react index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

// ─── START ───────────────────────────────────────────────────────────────────
app.listen(5000, () => console.log('✓ Server running on port 5000'));