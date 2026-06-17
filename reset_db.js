import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Circular from './models/Circular.js';
import Department from './models/Department.js';
import Principal from './models/Principal.js';
import HOD from './models/HOD.js';
import Faculty from './models/Faculty.js';
import Student from './models/Student.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

async function clearAndSetup() {
  try {
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected!");

    console.log("Cleaning all collections...");
    await User.deleteMany({});
    await Circular.deleteMany({});
    await Department.deleteMany({});
    await Principal.deleteMany({});
    await HOD.deleteMany({});
    await Faculty.deleteMany({});
    await Student.deleteMany({});
    console.log("✅ Database Wiped Clean!");

    console.log("Creating Principal account (vannuru13@gmail.com)...");
    
    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("112233", salt);

    const principal = new Principal({
      name: "Principal Bengaluru Engineering College",
      email: "vannuru13@gmail.com", 
      password: hashedPassword, 
      role: "principal",
      qual: "Ph.D., Senior Administrator", // Mapped from designation
      desc: "Authorized Principal Portal for Bengaluru Engineering College.", // Mapped from bio
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400"
    });

    await principal.save();
    console.log("✅ Principal Account Created Successfully!");
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

clearAndSetup();
