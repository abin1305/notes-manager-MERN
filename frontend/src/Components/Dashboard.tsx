import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaStickyNote,
  FaSearch,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSignOutAlt,
  FaUser,
  FaChevronDown,
} from "react-icons/fa";
import { notesAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Close profile menu on outside clicks
  useEffect(() => {
    const closeMenu = () => setShowProfileMenu(false);
    if (showProfileMenu) {
      document.addEventListener("click", closeMenu);
    }
    return () => document.removeEventListener("click", closeMenu);
  }, [showProfileMenu]);

  const toggleProfileMenu = (e) => {
    e.stopPropagation();
    setShowProfileMenu(!showProfileMenu);
  };

  // Fetch notes on mount
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await notesAPI.getAll();
      setNotes(response.data);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to fetch notes";
      setError(errorMsg);
      console.error("Failed to fetch notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setError("");
      setSuccess("");
      if (editingId) {
        await notesAPI.update(editingId, { title, description });
        setSuccess("Note updated successfully!");
      } else {
        await notesAPI.create(title, description);
        setSuccess("Note created successfully!");
      }
      setTitle("");
      setDescription("");
      setShowForm(false);
      setEditingId(null);
      setTimeout(() => setSuccess(""), 3000);
      fetchNotes();
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to save note";
      setError(errorMsg);
      console.error("Failed to save note:", error);
    }
  };

  const handleDeleteNote = async (id) => {
    if (confirm("Are you sure you want to delete this note?")) {
      try {
        setError("");
        await notesAPI.delete(id);
        setSuccess("Note deleted successfully!");
        setTimeout(() => setSuccess(""), 3000);
        fetchNotes();
      } catch (error) {
        const errorMsg = error.response?.data?.message || error.message || "Failed to delete note";
        setError(errorMsg);
        console.error("Failed to delete note:", error);
      }
    }
  };

  const handleEditNote = (note) => {
    setTitle(note.title);
    setDescription(note.description);
    setEditingId(note._id);
    setShowForm(true);
    setError("");
  };

  const handleLogout = () => {
    logout();
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6">

      {/* Background Blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-pink-400 opacity-20 rounded-full blur-3xl"></div>

      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-400 opacity-20 rounded-full blur-3xl"></div>

      {/* Error/Success Messages */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="mb-6 bg-red-500/20 border border-red-400 text-red-200 px-6 py-4 rounded-lg backdrop-blur-lg"
        >
          {error}
        </motion.div>
      )}

      {success && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="mb-6 bg-green-500/20 border border-green-400 text-green-200 px-6 py-4 rounded-lg backdrop-blur-lg"
        >
          {success}
        </motion.div>
      )}

      {/* Header with Profile Dropdown */}
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex justify-between items-center mb-10 gap-4"
      >
        <div className="text-left flex-1">
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Welcome Back, <span className="text-yellow-300 font-extrabold">{user?.name || "Guest"}</span> 👋
          </h1>

          <p className="text-white/80 mt-2 text-lg">
            Manage your notes beautifully
          </p>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleProfileMenu}
            className="flex items-center gap-3 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-2xl border border-white/20 backdrop-blur-lg shadow-lg transition"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-r from-pink-500 to-indigo-500 flex items-center justify-center font-bold text-white border border-white/30">
              {user?.name ? user.name.charAt(0).toUpperCase() : <FaUser className="text-sm" />}
            </div>
            <span className="hidden md:inline font-medium text-white/90">
              {user?.name || "Profile"}
            </span>
            <FaChevronDown className={`text-white/70 transition-transform duration-200 ${showProfileMenu ? "rotate-180" : ""}`} />
          </motion.button>

          {showProfileMenu && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 py-2 origin-top-right text-gray-800"
            >
              {/* User Info Header */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-gray-800 leading-none">{user?.name || "User"}</p>
                <p className="text-xs text-gray-500 mt-1 truncate">{user?.email || "user@example.com"}</p>
              </div>

              {/* Menu Items */}
              <div className="p-1.5 space-y-1">
                <button
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-purple-50 text-left transition font-medium text-sm text-gray-700 hover:text-purple-700"
                >
                  <span className="p-1.5 bg-purple-50 text-purple-600 rounded-lg transition">
                    <FaStickyNote />
                  </span>
                  Dashboard
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-red-50 text-left transition font-medium text-sm text-red-600 hover:text-red-700"
                >
                  <span className="p-1.5 bg-red-50 text-red-600 rounded-lg transition">
                    <FaSignOutAlt />
                  </span>
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/20 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
        >
          <h3 className="text-white text-lg">Total Notes</h3>
          <p className="text-4xl font-bold text-white mt-2">{notes.length}</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/20 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
        >
          <h3 className="text-white text-lg">Today</h3>
          <p className="text-4xl font-bold text-green-300 mt-2">
            {new Date().toLocaleDateString()}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          className="bg-white/20 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
        >
          <h3 className="text-white text-lg">Status</h3>
          <p className="text-4xl font-bold text-yellow-300 mt-2">Active</p>
        </motion.div>
      </div>

      {/* Search */}
      <div className="relative max-w-2xl mx-auto mb-10">
        <FaSearch className="absolute left-5 top-5 text-white" />

        <input
          type="text"
          placeholder="Search Notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="
            w-full
            pl-14
            pr-4
            py-4
            rounded-2xl
            bg-white/20
            backdrop-blur-lg
            border
            border-white/20
            text-white
            placeholder-white/70
            outline-none
          "
        />
      </div>

      {/* Add Note Form Modal */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {editingId ? "Edit Note" : "Add New Note"}
            </h3>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleAddNote} className="space-y-4">
              <div>
                <label className="text-gray-700 block mb-2">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Note description"
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-2 rounded-lg hover:shadow-lg transition"
                >
                  {editingId ? "Update" : "Add"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setTitle("");
                    setDescription("");
                    setEditingId(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-800 font-bold py-2 rounded-lg hover:shadow-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Notes Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-1 gap-6 mb-20">
        {loading ? (
          <div className="col-span-full text-center text-white text-lg">
            Loading notes...
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="col-span-full text-center text-white text-lg">
            No notes found. Create your first note!
          </div>
        ) : (
          filteredNotes.map((note, index) => (
            <motion.div
              key={note._id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{
                scale: 1.03,
                y: -5,
              }}
              className="
                bg-white
                rounded-3xl
                p-6
                shadow-2xl
              "
            >
              <div className="flex items-center gap-3 mb-4">
                <FaStickyNote className="text-purple-600 text-2xl" />

                <h2 className="text-xl font-bold text-gray-800">
                  {note.title}
                </h2>
              </div>

              <p className="text-gray-600 mb-6">
                {note.description}
              </p>

              <div className="flex gap-3 justify-end ">
                <button
                  onClick={() => handleEditNote(note)}
                  className="
                    flex
                    items-center
                    gap-2
                    bg-yellow-400
                    px-4
                    py-2
                    rounded-xl
                    hover:scale-105
                    transition
                    font-semibold
                  "
                >
                  <FaEdit />
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteNote(note._id)}
                  className="
                    flex
                    items-center
                    gap-2
                    bg-red-500
                    text-white
                    px-4
                    py-2
                    rounded-xl
                    hover:scale-105
                    transition
                    font-semibold
                  "
                >
                  <FaTrash />
                  Delete
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowForm(true)}
        className="
          fixed
          bottom-8
          right-8
          w-16
          h-16
          rounded-full
          bg-pink-600
          text-white
          text-3xl
          shadow-2xl
          flex
          items-center
          justify-center
          hover:bg-pink-700
          transition
        "
      >
        <FaPlus />
      </motion.button>
    </div>
  );
};

export default Dashboard;