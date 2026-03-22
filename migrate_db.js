const mongoose = require('mongoose');

// Source: Local MongoDB
const SOURCE_URI = 'mongodb://localhost:27017/coderise';
// Destination: New Cloud Atlas MongoDB
const DEST_URI = 'mongodb+srv://SproutsOrgs:SproutsOrgs12345@cluster0.1i9dtge.mongodb.net/coderise?appName=Cluster0';

async function migrate() {
  try {
    console.log('--- Database Migration Started ---');

    // Connect to Source
    const sourceConn = await mongoose.createConnection(SOURCE_URI).asPromise();
    console.log('Connected to Source (Local)');

    // Connect to Destination
    const destConn = await mongoose.createConnection(DEST_URI).asPromise();
    console.log('Connected to Destination (Cloud)');

    // Get all collections from Source
    const collections = await sourceConn.db.listCollections().toArray();
    console.log(`Found ${collections.length} collections.`);

    for (const colInfo of collections) {
      const colName = colInfo.name;
      console.log(`Migrating collection: ${colName}...`);

      const sourceCol = sourceConn.db.collection(colName);
      const destCol = destConn.db.collection(colName);

      // Get all documents
      const docs = await sourceCol.find({}).toArray();
      if (docs.length > 0) {
        // Clear destination collection first (optional, but safer for fresh migration)
        await destCol.deleteMany({});
        // Insert docs
        await destCol.insertMany(docs);
        console.log(`  - Migrated ${docs.length} documents.`);
      } else {
        console.log(`  - Collection empty. Skipping.`);
      }
    }

    console.log('--- Migration Completed Successfully ---');
    process.exit(0);
  } catch (err) {
    console.error('Migration Failed:', err.message);
    console.info('Tip: Ensure your IP is whitelisted in MongoDB Atlas Network Access.');
    process.exit(1);
  }
}

migrate();
