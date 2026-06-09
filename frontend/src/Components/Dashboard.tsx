import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
import { tasksAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<any[]>([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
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

  const toggleProfileMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowProfileMenu(!showProfileMenu);
  };

  // Fetch tasks with pagination, search, and status
  const fetchTasks = async (currentPage = page, currentSearch = search, currentStatus = statusFilter) => {
    try {
      setLoading(true);
      setError("");
      
      const response = await tasksAPI.getAll({
        page: currentPage,
        limit: 6,
        search: currentSearch,
        status: currentStatus,
      });

      setTasks(response.data.tasks || []);
      setTotalTasks(response.data.total || 0);
      setTotalPages(response.data.pages || 1);
      setPage(response.data.page || 1);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to fetch tasks";
      setError(errorMsg);
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch tasks when pagination or status filters change
  useEffect(() => {
    fetchTasks(page, search, statusFilter);
  }, [page, statusFilter]);

  // Debounced search fetch
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setPage(1);
      fetchTasks(1, search, statusFilter);
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      setError("");
      setSuccess("");
      
      if (editingId) {
        await tasksAPI.update(editingId, { title, description });
        setSuccess("Task updated successfully!");
      } else {
        await tasksAPI.create(title, description);
        setSuccess("Task created successfully!");
      }
      
      setTitle("");
      setDescription("");
      setShowForm(false);
      setEditingId(null);
      setTimeout(() => setSuccess(""), 3000);
      fetchTasks(1, search, statusFilter);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to save task";
      setError(errorMsg);
      console.error("Failed to save task:", error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      try {
        setError("");
        await tasksAPI.delete(id);
        setSuccess("Task deleted successfully!");
        setTimeout(() => setSuccess(""), 3000);
        
        const isLastItemOnPage = tasks.length === 1 && page > 1;
        const targetPage = isLastItemOnPage ? page - 1 : page;
        fetchTasks(targetPage, search, statusFilter);
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || error.message || "Failed to delete task";
        setError(errorMsg);
        console.error("Failed to delete task:", error);
      }
    }
  };

  const handleToggleStatus = async (task: any) => {
    try {
      setError("");
      const newStatus = task.status === "completed" ? "pending" : "completed";
      await tasksAPI.update(task._id, { status: newStatus });
      fetchTasks(page, search, statusFilter);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || "Failed to update task status";
      setError(errorMsg);
      console.error("Failed to update task status:", error);
    }
  };

  const handleEditTask = (task: any) => {
    setTitle(task.title);
    setDescription(task.description);
    setEditingId(task._id);
    setShowForm(true);
    setError("");
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-6">
      {/* Background Blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-pink-400 opacity-20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-400 opacity-20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Notifications */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-red-500/90 border border-red-400 text-white px-6 py-3.5 rounded-2xl shadow-xl backdrop-blur-lg font-medium"
          >
            {error}
          </motion.div>
        )}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-green-500/90 border border-green-400 text-white px-6 py-3.5 rounded-2xl shadow-xl backdrop-blur-lg font-medium"
          >
            {success}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header with Profile Dropdown */}
      <motion.div
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex justify-between items-center mb-10 gap-4 max-w-7xl mx-auto"
      >
        <div className="text-left flex-1">
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Welcome Back, <span className="text-yellow-300 font-extrabold">{user?.name || "Guest"}</span> 👋
          </h1>
          <p className="text-white/80 mt-2 text-lg">
            Manage your tasks beautifully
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

          <AnimatePresence>
            {showProfileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="absolute right-0 mt-3 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 py-2 origin-top-right text-gray-800"
              >
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-800 leading-none">{user?.name || "User"}</p>
                  <p className="text-xs text-gray-500 mt-1 truncate">{user?.email || "user@example.com"}</p>
                </div>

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
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
          >
            <h3 className="text-white/80 text-lg">Total Tasks</h3>
            <p className="text-4xl font-bold text-white mt-2">{totalTasks}</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
          >
            <h3 className="text-white/80 text-lg">Today</h3>
            <p className="text-4xl font-bold text-green-300 mt-2">
              {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/20"
          >
            <h3 className="text-white/80 text-lg">Filter View</h3>
            <p className="text-4xl font-bold text-yellow-300 mt-2 capitalize">
              {statusFilter === "all" ? "All Tasks" : statusFilter}
            </p>
          </motion.div>
        </div>

        {/* Search */}
        <div className="relative max-w-2xl mx-auto mb-8">
          <FaSearch className="absolute left-5 top-5 text-white/60 text-lg" />
          <input
            type="text"
            placeholder="Search tasks by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full
              pl-14
              pr-5
              py-4
              rounded-2xl
              bg-white/20
              backdrop-blur-lg
              border
              border-white/20
              text-white
              placeholder-white/60
              outline-none
              focus:bg-white/25
              focus:border-white/30
              transition-all
            "
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center gap-2 mb-10 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl max-w-md mx-auto border border-white/10">
          {[
            { id: "all", label: "All Tasks" },
            { id: "pending", label: "Pending" },
            { id: "completed", label: "Completed" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`
                flex-1
                py-2.5
                px-4
                rounded-xl
                font-bold
                text-sm
                transition-all
                ${statusFilter === tab.id
                  ? "bg-white text-purple-700 shadow-md scale-100"
                  : "text-white/80 hover:text-white hover:bg-white/5"}
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tasks Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center text-white text-lg py-12">
              <div className="inline-block w-8 h-8 border-4 border-white/40 border-t-white rounded-full animate-spin mb-4"></div>
              <p>Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="col-span-full text-center text-white text-lg py-12 bg-white/10 backdrop-blur-md rounded-3xl border border-white/10">
              No tasks found. Create a task to get started!
            </div>
          ) : (
            tasks.map((task, index) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{
                  scale: 1.02,
                  y: -3,
                }}
                className={`
                  bg-white
                  rounded-3xl
                  p-6
                  shadow-xl
                  border
                  transition-all
                  ${task.status === "completed" ? "border-green-100 bg-green-50/10" : "border-gray-100"}
                `}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleStatus(task)}
                      className="mt-1 flex-shrink-0 focus:outline-none transition-transform active:scale-95"
                    >
                      {task.status === "completed" ? (
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white border border-green-600">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-gray-300 hover:border-purple-500 transition-colors bg-white" />
                      )}
                    </button>

                    <div>
                      <h2 className={`text-xl font-bold text-gray-800 transition-all ${task.status === "completed" ? "line-through text-gray-400 font-medium" : ""}`}>
                        {task.title}
                      </h2>
                      <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mt-1.5 ${task.status === "completed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-800"}`}>
                        {task.status === "completed" ? "Completed" : "Pending"}
                      </span>
                    </div>
                  </div>

                  <FaStickyNote className={`text-2xl mt-1 ${task.status === "completed" ? "text-green-300" : "text-purple-600"}`} />
                </div>

                <p className={`text-gray-600 mb-6 min-h-[48px] whitespace-pre-wrap ${task.status === "completed" ? "text-gray-400" : ""}`}>
                  {task.description || <span className="text-gray-300 italic">No description</span>}
                </p>

                <div className="flex gap-3 pt-2 border-t border-gray-50">
                  <button
                    onClick={() => handleEditTask(task)}
                    className="
                      flex
                      items-center
                      gap-2
                      bg-yellow-400/90
                      hover:bg-yellow-400
                      text-gray-950
                      px-4
                      py-2
                      rounded-xl
                      hover:scale-105
                      transition-all
                      font-semibold
                      text-sm
                    "
                  >
                    <FaEdit />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    className="
                      flex
                      items-center
                      gap-2
                      bg-red-500/90
                      hover:bg-red-500
                      text-white
                      px-4
                      py-2
                      rounded-xl
                      hover:scale-105
                      transition-all
                      font-semibold
                      text-sm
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

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12 mb-20">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="
                px-4
                py-2.5
                rounded-xl
                bg-white/10
                hover:bg-white/20
                disabled:opacity-40
                disabled:hover:bg-white/10
                text-white
                font-semibold
                border
                border-white/10
                transition-all
                disabled:cursor-not-allowed
              "
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`
                  w-10
                  h-10
                  rounded-xl
                  font-bold
                  transition-all
                  ${page === p
                    ? "bg-white text-purple-700 shadow-lg scale-105"
                    : "bg-white/10 text-white hover:bg-white/25 border border-white/10"}
                `}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="
                px-4
                py-2.5
                rounded-xl
                bg-white/10
                hover:bg-white/20
                disabled:opacity-40
                disabled:hover:bg-white/10
                text-white
                font-semibold
                border
                border-white/10
                transition-all
                disabled:cursor-not-allowed
              "
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Task Form Modal */}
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
              {editingId ? "Edit Task" : "Add New Task"}
            </h3>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="text-gray-700 block mb-2 font-medium">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="text-gray-700 block mb-2 font-medium">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Task description"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-2.5 rounded-lg hover:shadow-lg transition"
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
                  className="flex-1 bg-gray-300 text-gray-800 font-bold py-2.5 rounded-lg hover:shadow-lg transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Floating Add Button */}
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
          transition-all
          z-40
        "
      >
        <FaPlus />
      </motion.button>
    </div>
  );
};

export default Dashboard;