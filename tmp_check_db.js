const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const projectSchema = new mongoose.Schema({}, { strict: false });
const Project = mongoose.model('Project', projectSchema);

async function checkProjects() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const projects = await Project.find({});
    // Just print the image URLs of the first few to see the format
    projects.forEach(p => {
      console.log(`Title: ${p.title}`);
      console.log(`Image: ${p.image}`);
      if (p.images) console.log(`Images: ${p.images}`);
      console.log('---');
    });
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
}

checkProjects();
