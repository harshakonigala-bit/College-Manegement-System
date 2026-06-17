import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

// Model Imports
import Principal from './models/Principal.js';
import Circular from './models/Circular.js';
import Department from './models/Department.js';
import HOD from './models/HOD.js';
import Faculty from './models/Faculty.js';
import Student from './models/Student.js';
import { connectDB } from './utils/dbConnect.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));
app.use(morgan('dev'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// ─── Auth Route ───────────────────────────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const principal = await Principal.findOne({ email });
    if (principal) {
      const isMatch = await bcrypt.compare(password, principal.password);
      if (isMatch) {
        return res.json({
          success: true,
          user: {
            name: principal.name,
            role: principal.role,
            email: principal.email,
            designation: principal.qual,
            bio: principal.desc,
            image: principal.image
          }
        });
      }
    }
    res.status(401).json({ success: false, message: 'Invalid credentials or access denied' });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// ─── Circulars Routes ─────────────────────────────────────────────────────────
app.get('/api/circulars', async (req, res) => {
  try {
    const circulars = await Circular.find().sort({ createdAt: -1 });
    res.json(circulars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/circulars', async (req, res) => {
  const circular = new Circular(req.body);
  try {
    const newCircular = await circular.save();
    res.status(201).json(newCircular);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ─── Departments Routes ───────────────────────────────────────────────────────
app.get('/api/departments', async (req, res) => {
  try {
    const depts = await Department.find();
    res.json(depts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/departments', async (req, res) => {
  try {
    const dept = new Department(req.body);
    const newDept = await dept.save();
    res.status(201).json(newDept);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/departments/:id', async (req, res) => {
  try {
    const updatedDept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedDept);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/departments/:id', async (req, res) => {
  try {
    const deptId = req.params.id;
    await Department.findByIdAndDelete(deptId);
    await HOD.deleteMany({ deptId });
    await Faculty.deleteMany({ deptId });
    await Student.deleteMany({ deptId });
    res.json({ message: 'Department and all associated records deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── HODs Routes ──────────────────────────────────────────────────────────────
app.get('/api/hods', async (req, res) => {
  try {
    const hods = await HOD.find();
    res.json(hods);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/hods', async (req, res) => {
  try {
    const hod = new HOD(req.body);
    const newHod = await hod.save();
    res.status(201).json(newHod);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put('/api/hods/:id', async (req, res) => {
  try {
    const updatedHod = await HOD.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedHod);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete('/api/hods/:id', async (req, res) => {
  try {
    await HOD.findByIdAndDelete(req.params.id);
    res.json({ message: 'HOD deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Faculty & Students Routes ────────────────────────────────────────────────
app.get('/api/faculty', async (req, res) => {
  try {
    const fac = await Faculty.find();
    res.json(fac);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/students', async (req, res) => {
  try {
    const studs = await Student.find();
    res.json(studs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── Static Frontend ──────────────────────────────────────────────────────────
const distPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ─── Boot: Connect DB first, then start server ────────────────────────────────
async function startServer() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await connectDB();                          // ← AWAITED — server only starts after DB is ready
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('💥 Failed to start server:', err.message);
    process.exit(1);                            // Exit cleanly so nodemon can restart
  }
}

startServer();
