const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../server/.env') });

const projectSchema = new mongoose.Schema({}, { strict: false });
const Project = mongoose.model('Project', projectSchema);

async function checkProjects() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const projects = await Project.find({});
    projects.forEach(p => {
      console.log(`ID: ${p._id} | Title: ${p.title}`);
      console.log(`  Main Image: ${p.image}`);
      if (p.images && p.images.length > 0) {
        console.log(`  Other Images: ${JSON.stringify(p.images)}`);
      }
      console.log('---');
    });
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}

checkProjects();
