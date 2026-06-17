import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

// Real model imports instead of inline definitions
import Principal from './models/Principal.js';
import Department from './models/Department.js';
import HOD from './models/HOD.js';
import Circular from './models/Circular.js';
import Faculty from './models/Faculty.js';
import Student from './models/Student.js';

async function seedData() {
  try {
    console.log('🚀 Starting Real Data Seeding...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to Database.');

    // 1. Clear existing (just in case)
    await Principal.deleteMany({});
    await Department.deleteMany({});
    await Circular.deleteMany({});
    await HOD.deleteMany({});
    await Faculty.deleteMany({});
    await Student.deleteMany({});
    console.log('🧹 Cleaned all collections.');

    // 2. Create Principal (Hashed Password)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('112233', salt);
    
    const principal = new Principal({
      name: 'Dr. S. R. Krishnan',
      email: 'vannuru13@gmail.com',
      password: hashedPassword,
      role: 'principal',
      qual: 'Ph.D. in Computer Science & Engineering',
      desc: 'An eminent academician with 25+ years of experience in institutional leadership and research.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400'
    });
    await principal.save();
    console.log('👤 Principal Created: vannuru13@gmail.com / 112233');

    // 3. Create Departments
    const depts = [
      { name: 'CSE', email: 'cse@bec.edu', password: 'password123' },
      { name: 'AIML', email: 'aiml@bec.edu', password: 'password123' },
      { name: 'ECE', email: 'ece@bec.edu', password: 'password123' }
    ];

    for (const d of depts) {
      const newDept = new Department(d);
      const savedDept = await newDept.save();
      console.log(`🏢 Department Created: ${d.name}`);

      // 4. Create HOD for each department (as HOD model)
      const hodPassword = await bcrypt.hash('hod123', salt);
      const hod = new HOD({
        name: `Prof. ${d.name} Head`,
        email: `hod.${d.name.toLowerCase()}@bec.edu`,
        password: hodPassword,
        phone: '9876543210',
        designation: 'Head of Department',
        details: `Expert in ${d.name} research and development.`,
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400',
        deptId: savedDept._id
      });
      await hod.save();
      console.log(`👨‍🏫 HOD Created for ${d.name}`);

      // 4a. Create Seed Faculty for this department
      const facultyData = [
        { name: `Dr. Alice (${d.name})`, email: `alice.${d.name.toLowerCase()}@bec.edu`, designation: 'Professor', deptId: savedDept._id },
        { name: `Dr. Bob (${d.name})`, email: `bob.${d.name.toLowerCase()}@bec.edu`, designation: 'Assistant Professor', deptId: savedDept._id }
      ];
      await Faculty.insertMany(facultyData);
      console.log(`👥 Faculty Seeded for ${d.name}`);

      // 4b. Create Seed Students for this department
      const studentData = [
        { name: `Student One (${d.name})`, email: `s1.${d.name.toLowerCase()}@bec.edu`, roll: `101-${d.name.toLowerCase()}`, year: '1st Year', section: 'A', deptId: savedDept._id, password: 'password123' },
        { name: `Student Two (${d.name})`, email: `s2.${d.name.toLowerCase()}@bec.edu`, roll: `102-${d.name.toLowerCase()}`, year: '1st Year', section: 'A', deptId: savedDept._id, password: 'password123' }
      ];
      await Student.insertMany(studentData);
      console.log(`🎓 Students Seeded for ${d.name}`);
    }

    // 5. Create Seed Circulars
    const seedCirculars = [
      { title: 'Campus Event', body: 'Annual Cultural Festival scheduled for next week.', type: 'msg' },
      { title: 'Exam Circular', body: 'Final semester exam schedule has been released.', type: 'msg' },
      { title: 'Maintenance Notice', body: 'Campus-wide Wi-Fi maintenance on Sunday.', type: 'msg' }
    ];

    await Circular.insertMany(seedCirculars);
    console.log('📢 Seed Circulars Created.');

    console.log('\n✨ ALL REAL DATA SEEDED SUCCESSFULLY.');
    console.log('You can now log in with: vannuru13@gmail.com / 112233');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seedData();
