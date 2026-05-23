import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { User, Mail, Lock, Phone, MapPin, ShieldAlert } from 'lucide-react';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await register({
        username,
        email,
        password,
        phone,
        address,
        role: 'Customer' // Defaults to customer for online shop registration
      });
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12 dark:bg-[#0c0604] transition-colors duration-200">
      <div className="w-full max-w-md rounded-3xl border border-bakery-200 bg-white p-8 shadow-xl dark:border-[#301c15] dark:bg-[#120a07] page-transition">
        {/* Header */}
        <div className="text-center">
          <span className="text-4xl">THE</span>
          <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">
            Create an Account
          </h2>
          <p className="mt-2 text-xs text-bakery-550 dark:text-bakery-400">
            Sign up for XM Bakeries online delivery in Kigali City
          </p>
        </div>

        {errorMsg && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-900 dark:bg-red-950/20 dark:text-red-300">
            <ShieldAlert size={16} className="text-red-600" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {/* Username */}
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Username</label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                <User size={16} />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="johndoe"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Email Address</label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@domain.com"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Password</label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                <Lock size={16} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Phone Number (MTN / Airtel)</label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                <Phone size={16} />
              </span>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+250 788 123 456"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Delivery Address</label>
            <div className="relative mt-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                <MapPin size={16} />
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Kiyovu, Nyarugenge, Kigali"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white transition-colors hover:bg-bakery-700 disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-bakery-550 dark:text-bakery-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-bakery-600 hover:underline dark:text-bakery-400">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
