// backend/test_db_edit.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');
const Note = require('./models/note');

async function testEdit() {
  try {
    console.log("Connecting to DB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected!");

    // 1. Create a dummy user
    const username = 'Edit Test User';
    const email = `edit_test_${Date.now()}@example.com`;
    const user = new User({ name: username, email, password: 'password123' });
    await user.save();
    console.log("Created User:", user._id);

    // 2. Create a note for this user
    const note = new Note({ title: 'Original Title', description: 'Original Description', userId: user._id });
    await note.save();
    console.log("Created Note:", note._id);

    // 3. Test findOneAndUpdate exactly like noteroutes.js
    const noteIdStr = note._id.toString();
    const userIdStr = user._id.toString();
    console.log(`Updating note ${noteIdStr} for user ${userIdStr}...`);

    const updated = await Note.findOneAndUpdate(
      { _id: noteIdStr, userId: userIdStr },
      { $set: { title: 'Updated Title', description: 'Updated Description' } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      console.log("❌ Failed to update: Note not found or unauthorized");
    } else {
      console.log("✅ Update successful! Updated note:", updated);
    }

    // Clean up
    await Note.findByIdAndDelete(note._id);
    await User.findByIdAndDelete(user._id);
    console.log("Cleanup complete.");

  } catch (err) {
    console.error("Test failed with error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

testEdit();
