import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Mail, Lock, ShieldAlert, KeyRound } from 'lucide-react';
import CustomModal from '../components/CustomModal';
import axios from 'axios';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // OTP Modal State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setOtpError('');
    setOtpSuccess('');
    if (!email) {
      setErrorMsg('Please enter your email address first, then click verification.');
      return;
    }
    try {
      const res = await axios.post('/api/auth/request-otp', { email });
      if (res.data.success) {
        setOtpEmail(email);
        setShowOtpModal(true);
        setOtpSuccess('OTP Code sent! Check your server console / terminal logs to retrieve the 6-digit code.');
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || 'Failed to dispatch OTP.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setOtpSuccess('');
    try {
      const res = await axios.post('/api/auth/verify-otp', { email: otpEmail, otp: otpCode });
      if (res.data.success) {
        setOtpSuccess('OTP Code Verified! You may now sign in using your account.');
        setTimeout(() => setShowOtpModal(false), 2000);
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || 'Incorrect OTP code.');
    }
  };

  // Helper credentials for demonstration/quick logins
  const loadDemoUser = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12 dark:bg-[#0c0604] transition-colors duration-200">
      <div className="w-full max-w-md rounded-3xl border border-bakery-200 bg-white p-8 shadow-xl dark:border-[#301c15] dark:bg-[#120a07] page-transition">
        {/* Header */}
        <div className="text-center">
          <span className="text-4xl">THE</span>
          <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">
            XM Bakeries at misekigoroye
          </h2>
          <p className="mt-2 text-xs text-bakery-550 dark:text-bakery-400">
            GET IN TOUCH WITH YOUR BUSINESS, ANYTIME, ANYWHERE
          </p>
        </div>

        {errorMsg && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-900 dark:bg-red-950/20 dark:text-red-300">
            <ShieldAlert size={16} className="text-red-600" />
            <p>{errorMsg}</p>
          </div>
        )}

        {/* Login Form */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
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
                placeholder="email@xmbakeries.rw"
                className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Password</label>
              <Link
                to="/forgot-password"
                className="text-[10px] font-semibold text-bakery-600 hover:underline dark:text-bakery-400"
              >
                Forgot Password?
              </Link>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white transition-colors hover:bg-bakery-700 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* OTP trigger link */}
        <div className="mt-4 text-center">
          <button
            onClick={handleRequestOtp}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-bakery-600 hover:underline dark:text-bakery-400"
          >
            <KeyRound size={12} />
            Verify Account 
          </button>
        </div>

        {/* Quick Demo Logins block */}
        <div className="mt-8 border-t border-bakery-100 pt-6 dark:border-bakery-900">
          <p className="text-[10px] font-bold text-bakery-400 uppercase tracking-wider text-center mb-3">
            Quick Credentials (Click to Autofill)
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <button
              onClick={() => loadDemoUser('admin@xmbakeries.rw')}
              className="rounded-lg border border-bakery-200 bg-bakery-50/50 py-1.5 hover:bg-bakery-100 dark:border-bakery-950 dark:bg-bakery-950/20"
            >
              Admin
            </button>
            <button
              onClick={() => loadDemoUser('sales@xmbakeries.rw')}
              className="rounded-lg border border-bakery-200 bg-bakery-50/50 py-1.5 hover:bg-bakery-100 dark:border-bakery-950 dark:bg-bakery-950/20"
            >
              PRODUSER
            </button>
            <button
              onClick={() => loadDemoUser('inventory@xmbakeries.rw')}
              className="rounded-lg border border-bakery-200 bg-bakery-50/50 py-1.5 hover:bg-bakery-100 dark:border-bakery-950 dark:bg-bakery-950/20"
            >
              Bakery Manager
            </button>
            <button
              onClick={() => loadDemoUser('driver@xmbakeries.rw')}
              className="rounded-lg border border-bakery-200 bg-bakery-50/50 py-1.5 hover:bg-bakery-100 dark:border-bakery-950 dark:bg-bakery-950/20"
            >
              Delivery board
            </button>
          </div>
          <div className="mt-2 text-center">
            <button
              onClick={() => loadDemoUser('customer@xmbakeries.rw')}
              className="w-full rounded-lg border border-bakery-200 bg-bakery-50/50 py-1.5 hover:bg-bakery-100 dark:border-bakery-950 dark:bg-bakery-950/20 text-[10px]"
            >
              BUYER
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-bakery-550 dark:text-bakery-400">
          Want to order online?{' '}
          <Link to="/register" className="font-semibold text-bakery-600 hover:underline dark:text-bakery-400">
            sign up here
          </Link>
        </div>
      </div>

      {/* OTP Verification Modal */}
      <CustomModal isOpen={showOtpModal} onClose={() => setShowOtpModal(false)} title="OTP Verification Screen">
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <p className="text-xs text-bakery-550">
            we have sent a 6-digit OTP code to your email <span className="font-bold">{otpEmail}</span>. Please enter the code below to verify your account and complete the setup process.
          </p>
          {otpSuccess && <p className="text-xs font-semibold text-emerald-600">{otpSuccess}</p>}
          {otpError && <p className="text-xs font-semibold text-red-600">{otpError}</p>}
          <div>
            <label className="text-xs font-bold text-bakery-800">Enter 6-Digit OTP</label>
            <input
              type="text"
              required
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="e.g. 123456"
              className="mt-1 w-full rounded-xl border border-bakery-200 py-2.5 px-4 text-xs font-bold text-center tracking-widest text-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-bakery-600 py-3 text-xs font-bold text-white hover:bg-bakery-700"
          >
            Verify and Complete Sign in
          </button>
        </form>
      </CustomModal>
    </div>
  );
};

export default Login;
