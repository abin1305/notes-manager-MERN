const express = require("express");
const auth = require("../middleware/auth");
const Task = require("../models/task");

const router = express.Router();

// Create Task
router.post("/", auth, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Title is required",
      });
    }

    const task = new Task({
      title,
      description,
      userId: req.user.id,
    });

    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get Tasks with Pagination, Search, and Status Filter
router.get("/", auth, async (req, res) => {
  try {
    const query = { userId: req.user.id };

    // Search by title (case-insensitive)
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: "i" };
    }

    // Filter by status
    if (req.query.status && req.query.status !== "all") {
      query.status = req.query.status;
    }

    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      tasks,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// Update Task (Updates title, description, or toggles status)
router.put("/:id", auth, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;

    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Task not found or unauthorized" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

// Delete Task
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Task not found or unauthorized" });
    }

    res.json({
      message: "Task Deleted",
    });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
