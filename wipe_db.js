import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

async function wipeDatabase() {
  try {
    console.log('⏳ Connecting to database for total wipe...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected.');

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`🔍 Found ${collections.length} collections.`);

    for (const col of collections) {
      const colName = col.name;
      const result = await mongoose.connection.db.collection(colName).deleteMany({});
      console.log(`🗑️  Deleted ${result.deletedCount} documents from [${colName}]`);
    }

    console.log('\n✨ DATABASE IS NOW COMPLETELY EMPTY. All mock data and credentials removed.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Wipe failed:', err);
    process.exit(1);
  }
}

wipeDatabase();
