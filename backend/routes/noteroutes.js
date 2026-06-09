// routes/noteRoutes.js

const express = require("express");
const auth = require("../middleware/auth");

const Note = require("../models/note");

const router = express.Router();

router.post("/", auth, async (req, res) => {
  try {
    console.log("📝 Creating note...");
    console.log("   User:", req.user);
    
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Title is required"
      });
    }

    console.log("   Title:", title);
    console.log("   UserId:", req.user.id);

    const note = new Note({
      title,
      description,
      userId: req.user.id, // req.user is populated by the auth middleware
    });

    const savedNote = await note.save();
    console.log("✅ Note saved:", savedNote._id);

    res.status(201).json(savedNote);
  } catch (error) {
    console.error("❌ Error creating note:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const notes = await Note.find({
      userId: req.user.id,
    });

    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

router.put("/:id", auth, async (req, res) => {
  try {
    const { title, description } = req.body;

    // Find the note by its ID AND the current user's ID to ensure ownership
    const updated = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { title, description } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Note not found or unauthorized" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating note:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    // Ensure user can only delete their own notes
    const deleted = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Note not found or unauthorized" });
    }

    res.json({
      message: "Note Deleted",
    });
  } catch (error) {
    console.error("Error deleting note:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});


module.exports = router;