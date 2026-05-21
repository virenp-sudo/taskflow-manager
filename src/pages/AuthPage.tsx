import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { signIn, signUp, signInWithGoogle } from '../lib/auth';

const features = [
  { emoji: '📋', title: 'Kanban Board', desc: 'Drag & drop tasks across columns', color: '#FFE0CC', text: '#C45A00' },
  { emoji: '🔔', title: 'Reminders',   desc: 'Never miss an important event',   color: '#E0EEFF', text: '#1A5FB4' },
  { emoji: '💡', title: 'Habits',      desc: 'Build routines that stick',        color: '#E8FFE8', text: '#1E7A1E' },
  { emoji: '🏷️', title: 'Tags & Lists', desc: 'Organise with colour & labels',   color: '#F3E8FF', text: '#7B2FBE' },
];

const floatingDots = [
  { cx: '10%', cy: '15%', r: 60,  delay: 0,    dur: 6  },
  { cx: '85%', cy: '20%', r: 40,  delay: 1.5,  dur: 8  },
  { cx: '70%', cy: '75%', r: 80,  delay: 0.8,  dur: 7  },
  { cx: '20%', cy: '80%', r: 50,  delay: 2,    dur: 9  },
  { cx: '50%', cy: '50%', r: 100, delay: 0.3,  dur: 10 },
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [info, setInfo]       = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setInfo(''); setLoading(true);
    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password, name);
        setInfo('Account created! Check your email to confirm, then sign in.');
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(''); setLoading(true);
    try { await signInWithGoogle(); }
    catch (err: any) { setError(err.message || 'Google sign-in failed'); setLoading(false); }
  };

  const inp = (name: string) =>
    `w-full px-4 py-3 rounded-xl border-2 text-gray-800 text-sm outline-none transition-all duration-200 ${
      focusedInput === name
        ? 'border-orange-400 shadow-md shadow-orange-100 bg-white'
        : 'border-gray-200 bg-gray-50 hover:border-gray-300'
    }`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ fontFamily: 'Nunito, sans-serif' }}>

      {}
      <div className="relative hidden lg:flex flex-col justify-center items-center flex-1 p-12 overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #FF9A5C 0%, #FF6B6B 45%, #C47AFF 100%)' }}>

        {/* Animated background blobs */}
        {floatingDots.map((d, i) => (
          <motion.div key={i}
            className="absolute rounded-full pointer-events-none"
            style={{ left: d.cx, top: d.cy, width: d.r * 2, height: d.r * 2, background: 'rgba(255,255,255,0.08)', transform: 'translate(-50%,-50%)' }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
            transition={{ repeat: Infinity, duration: d.dur, delay: d.delay, ease: 'easeInOut' }}
          />
        ))}

        {/* Floating emoji particles */}
        {['✅','⚡','🎯','🌟','💪'].map((em, i) => (
          <motion.div key={em}
            className="absolute text-2xl pointer-events-none select-none"
            style={{ left: `${15 + i * 18}%`, top: `${10 + (i % 2) * 70}%` }}
            animate={{ y: [0, -18, 0], rotate: [-5, 5, -5], opacity: [0.4, 0.8, 0.4] }}
            transition={{ repeat: Infinity, duration: 3 + i * 0.7, delay: i * 0.5, ease: 'easeInOut' }}
          >
            {em}
          </motion.div>
        ))}

        {/* Main content */}
        <div className="relative z-10 text-center text-white max-w-sm w-full">
          {/* Logo */}
          <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
            className="w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center text-4xl shadow-2xl"
            style={{ background: 'rgba(255,255,255,0.25)', backdropFilter: 'blur(12px)', border: '2px solid rgba(255,255,255,0.4)' }}>
            ✅
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }}
            className="text-5xl font-black mb-3 tracking-tight"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.15)' }}>
            TaskFlow
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg leading-relaxed mb-10"
            style={{ color: 'rgba(255,255,255,0.92)', textShadow: '0 1px 8px rgba(0,0,0,0.1)' }}>
            Manage habits, reminders, events &amp; activities — all in one beautiful place.
          </motion.p>

          {/* Feature cards */}
          <div className="grid grid-cols-2 gap-3">
            {features.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 30, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.55 + i * 0.12, type: 'spring', stiffness: 180, damping: 18 }}
                whileHover={{ scale: 1.06, y: -3, transition: { duration: 0.2 } }}
                className="rounded-2xl p-4 text-left cursor-default"
                style={{ background: 'rgba(255,255,255,0.95)', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>
                <motion.div
                  animate={{ rotate: [0, -8, 8, 0] }}
                  transition={{ repeat: Infinity, duration: 3 + i * 0.5, delay: i * 0.3, ease: 'easeInOut' }}
                  className="text-2xl mb-2">
                  {f.emoji}
                </motion.div>
                <p className="font-black text-sm leading-tight" style={{ color: f.text }}>{f.title}</p>
                <p className="text-xs mt-0.5 leading-snug" style={{ color: '#666' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Stats strip */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }}
            className="mt-8 flex items-center justify-center gap-6">
            {[{ n: '10k+', l: 'Tasks done' }, { n: '500+', l: 'Active users' }, { n: '99%', l: 'Uptime' }].map((s, i) => (
              <div key={s.l} className="text-center">
                <p className="text-xl font-black" style={{ color: 'rgba(255,255,255,1)' }}>{s.n}</p>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.75)' }}>{s.l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-8"
        style={{ background: 'linear-gradient(160deg, #FFF8F0 0%, #F8F4FF 100%)' }}>

        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center text-3xl shadow-lg"
              style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)' }}>
              ✅
            </motion.div>
            <h2 className="text-2xl font-black text-gray-800">TaskFlow</h2>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl p-7 sm:p-8" style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.10)' }}>

            {/* Header */}
            <div className="mb-7">
              <AnimatePresence mode="wait">
                <motion.div key={isLogin ? 'l' : 's'}
                  initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.25 }}>
                  <h2 className="text-2xl font-black text-gray-800">
                    {isLogin ? 'Welcome back 👋' : 'Create account ✨'}
                  </h2>
                  <p className="text-sm text-gray-400 mt-1">
                    {isLogin ? 'Sign in to continue to TaskFlow' : 'Join thousands of productive people'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Form */}
            <AnimatePresence mode="wait">
              <motion.form key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleSubmit} className="space-y-4">

                {!isLogin && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Full Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required
                      placeholder="Your name" onFocus={() => setFocusedInput('name')} onBlur={() => setFocusedInput('')}
                      className={inp('name')} />
                  </motion.div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    placeholder="you@example.com" onFocus={() => setFocusedInput('email')} onBlur={() => setFocusedInput('')}
                    className={inp('email')} />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                    placeholder="••••••••" onFocus={() => setFocusedInput('password')} onBlur={() => setFocusedInput('')}
                    className={inp('password')} />
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                      className="text-red-500 text-xs bg-red-50 border border-red-100 p-3 rounded-xl leading-relaxed">
                      ⚠️ {error}
                    </motion.p>
                  )}
                  {info && (
                    <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                      className="text-green-600 text-xs bg-green-50 border border-green-100 p-3 rounded-xl leading-relaxed">
                      ✅ {info}
                    </motion.p>
                  )}
                </AnimatePresence>

                <motion.button type="submit" disabled={loading}
                  whileTap={{ scale: loading ? 1 : 0.97 }}
                  whileHover={{ scale: loading ? 1 : 1.01 }}
                  className="w-full py-3.5 rounded-xl font-black text-white text-sm relative overflow-hidden disabled:opacity-60 transition-all"
                  style={{ background: 'linear-gradient(135deg,#FF9A5C,#FF6B6B)', boxShadow: '0 6px 20px rgba(255,107,107,0.35)' }}>
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                        className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      Please wait…
                    </span>
                  ) : isLogin ? '→ Sign In' : '→ Create Account'}
                </motion.button>
              </motion.form>
            </AnimatePresence>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Google */}
            <motion.button onClick={handleGoogle} disabled={loading}
              whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.01, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
              className="w-full py-3.5 rounded-xl border-2 border-gray-200 flex items-center justify-center gap-3 font-bold text-gray-700 text-sm hover:bg-gray-50 transition-all">
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/>
                <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"/>
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/>
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/>
              </svg>
              Continue with Google
            </motion.button>

            {/* Toggle */}
            <p className="text-center mt-6 text-sm text-gray-400">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <motion.button whileTap={{ scale: 0.95 }}
                onClick={() => { setIsLogin(!isLogin); setError(''); setInfo(''); }}
                className="font-black transition-colors" style={{ color: '#FF6B6B' }}>
                {isLogin ? 'Sign up free' : 'Sign in'}
              </motion.button>
            </p>
          </div>

          {/* Mobile feature pills */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="lg:hidden flex flex-wrap justify-center gap-2 mt-6">
            {features.map((f, i) => (
              <motion.span key={f.title}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 + i * 0.08 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                style={{ background: f.color, color: f.text }}>
                {f.emoji} {f.title}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
