import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaLock } from 'react-icons/fa';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log("🔐 Attempting login with:", email);
      const response = await authAPI.login(email, password);
      console.log("✅ Login successful, response:", response.data);
      
      login(response.data.user, response.data.token);
      console.log("✅ Token stored in localStorage and context");
      // Dashboard will be shown after login
    } catch (err) {
      console.error("❌ Login failed:", err);
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 w-full max-w-md shadow-2xl border border-white/20"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">Login</h2>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-2 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-white/80 block mb-2">Email</label>
            <div className="flex items-center bg-white/20 rounded-xl px-4 py-3">
              <FaEnvelope className="text-white/60 mr-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="bg-transparent text-white placeholder-white/50 outline-none flex-1"
              />
            </div>
          </div>

          <div>
            <label className="text-white/80 block mb-2">Password</label>
            <div className="flex items-center bg-white/20 rounded-xl px-4 py-3">
              <FaLock className="text-white/60 mr-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="bg-transparent text-white placeholder-white/50 outline-none flex-1"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-orange-400 text-white font-bold py-3 rounded-xl mt-6 disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </motion.button>
        </form>

        <p className="text-white/60 text-center mt-6">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-pink-300 hover:text-pink-200 font-semibold"
          >
            Register here
          </button>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
