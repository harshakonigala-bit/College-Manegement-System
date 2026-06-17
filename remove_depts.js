import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import Department from './models/Department.js';
import HOD from './models/HOD.js';
import Faculty from './models/Faculty.js';
import Student from './models/Student.js';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in the environment variables.');
  process.exit(1);
}

mongoose.connect(MONGODB_URI)
.then(async () => {
  console.log('✅ Connected to MongoDB.');

  const deptNames = ['CSE', 'AIML', 'ECE'];
  
  // Find the departments first to get their IDs
  const depts = await Department.find({ name: { $in: deptNames } });
  const deptIds = depts.map(d => d._id);

  if (deptIds.length > 0) {
    // Delete associated documents
    const hodResult = await HOD.deleteMany({ deptId: { $in: deptIds } });
    console.log(`🗑️ Deleted ${hodResult.deletedCount} HODs associated with departments.`);

    const facultyResult = await Faculty.deleteMany({ deptId: { $in: deptIds } });
    console.log(`🗑️ Deleted ${facultyResult.deletedCount} Faculty members associated with departments.`);

    const studentResult = await Student.deleteMany({ deptId: { $in: deptIds } });
    console.log(`🗑️ Deleted ${studentResult.deletedCount} Students associated with departments.`);

    const deptResult = await Department.deleteMany({ _id: { $in: deptIds } });
    console.log(`🗑️ Deleted ${deptResult.deletedCount} departments: ${deptNames.join(', ')}.`);
  } else {
    console.log('ℹ️ No matching departments found to delete.');
  }

  process.exit(0);
}).catch(e => { 
  console.error('❌ Database connection/operation failed:', e); 
  process.exit(1); 
});
