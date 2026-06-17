import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import Principal from './models/Principal.js';

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database...');

    const email = 'vannuru13@gmail.com';
    const password = '112233';
    
    // Check if exists
    const existing = await Principal.findOne({ email });
    if (existing) {
      console.log('Principal already exists.');
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newPrincipal = new Principal({
        name: 'Bengaluru Principal',
        email,
        password: hashedPassword,
        role: 'principal',
        qual: 'Senior Administrator',
        desc: 'Welcome to the unified administrative portal.'
      });
      await newPrincipal.save();
      console.log('✅ Created Principal account:');
      console.log('   Email:', email);
      console.log('   Password:', password);
    }
    
    await mongoose.connection.close();
  } catch (err) {
    console.error(err);
  }
}

seed();
