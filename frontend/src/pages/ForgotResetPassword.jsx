import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, KeyRound, ShieldAlert, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const ForgotResetPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = Forgot email, 2 = Enter code & new password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      if (res.data.success) {
        setSuccessMsg('Reset code dispatched! Please check your terminal console / server logs.');
        setStep(2);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Email not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await axios.post('/api/auth/reset-password', { email, code, newPassword });
      if (res.data.success) {
        setSuccessMsg('Password has been successfully updated. Redirecting to login...');
        setTimeout(() => navigate('/login'), 2500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Incorrect verification code or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-4 py-12 dark:bg-[#0c0604] transition-colors duration-200">
      <div className="w-full max-w-md rounded-3xl border border-bakery-200 bg-white p-8 shadow-xl dark:border-[#301c15] dark:bg-[#120a07] page-transition">
        {/* Header */}
        <div className="text-center">
          <span className="text-4xl">🔑</span>
          <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">
            {step === 1 ? 'Password Recovery' : 'Reset Your Password'}
          </h2>
          <p className="mt-2 text-xs text-bakery-550 dark:text-bakery-400">
            {step === 1 
              ? 'Enter your email and we will send a password reset code.' 
              : 'Enter the code printed in the server logs along with your new password.'
            }
          </p>
        </div>

        {errorMsg && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-900 dark:bg-red-950/20 dark:text-red-300">
            <ShieldAlert size={16} className="text-red-600" />
            <p>{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-300">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <p>{successMsg}</p>
          </div>
        )}

        {step === 1 ? (
          /* Step 1: Forgot Request */
          <form className="mt-6 space-y-4" onSubmit={handleForgotSubmit}>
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
                  placeholder="admin@xmbakeries.rw"
                  className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white transition-colors hover:bg-bakery-700 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Send Verification Code'}
            </button>
          </form>
        ) : (
          /* Step 2: Reset Form */
          <form className="mt-6 space-y-4" onSubmit={handleResetSubmit}>
            {/* Code */}
            <div>
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">Verification Code</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                  <KeyRound size={16} />
                </span>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="6-Digit Reset Code"
                  className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs font-bold tracking-widest dark:border-bakery-900 dark:bg-[#180e0a]"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="text-xs font-bold text-bakery-800 dark:text-bakery-300">New Password</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-bakery-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full rounded-xl border border-bakery-200 py-2.5 pl-10 pr-4 text-xs dark:border-bakery-900 dark:bg-[#180e0a]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-bakery-650 py-3 text-xs font-bold text-white transition-colors hover:bg-bakery-700 disabled:opacity-50"
            >
              {loading ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-xs text-bakery-550 dark:text-bakery-400">
          <Link to="/login" className="font-semibold text-bakery-600 hover:underline dark:text-bakery-400">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotResetPassword;
