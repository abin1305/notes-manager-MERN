const mongoose = require('mongoose');
const Note = require('./models/note');
const User = require('./models/user');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/notes_db_test');
  
  const user = new User({ name: 'test', email: 'test' + Date.now() + '@test.com', password: 'test' });
  await user.save();
  
  const note = new Note({ title: 'test', description: 'test', userId: user._id });
  await note.save();
  
  console.log('Original Note:', note.title, note.description);
  
  // Test without $set
  const updated1 = await Note.findOneAndUpdate(
    { _id: note._id, userId: user._id },
    { title: 'updated 1', description: 'desc 1' },
    { new: true }
  );
  console.log('After update without $set:', updated1.title, updated1.description);
  
  await mongoose.disconnect();
}

run().catch(console.log);
