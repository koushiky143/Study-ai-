import { FormEvent, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  BookOpen,
  BarChart3,
  Layers,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { UserSession } from '../types/study';
import { getInitials } from '../services/storage';
import { StudyLogo } from './StudyLogo';

interface LoginScreenProps {
  onAuthenticated: (session: UserSession) => void;
}

type AuthMode = 'signin' | 'signup';
type SubmitPhase = 'idle' | 'loading' | 'success';

interface FloatingInputProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
  error?: string;
  autoComplete?: string;
  rightSlot?: React.ReactNode;
}

function FloatingInput({
  id,
  label,
  type,
  value,
  onChange,
  icon,
  error,
  autoComplete,
  rightSlot,
}: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;

  return (
    <div className="space-y-1.5">
      <div
        className={`relative flex items-center rounded-xl border transition-all duration-200 bg-white/[0.06] ${
          error
            ? 'border-rose-400/70 ring-2 ring-rose-500/20'
            : focused
              ? 'border-indigo-400/80 ring-2 ring-indigo-500/25 bg-white/[0.09]'
              : 'border-white/12 hover:border-white/25'
        }`}
      >
        <span
          className={`pl-3.5 transition-colors duration-200 ${
            focused ? 'text-indigo-300' : 'text-slate-400'
          }`}
        >
          {icon}
        </span>
        <div className="relative flex-1">
          <input
            id={id}
            type={type}
            value={value}
            autoComplete={autoComplete}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(e) => onChange(e.target.value)}
            placeholder=" "
            className="w-full bg-transparent px-3 pt-5 pb-2 text-sm text-white outline-none placeholder-transparent"
          />
          <label
            htmlFor={id}
            className={`pointer-events-none absolute left-3 transition-all duration-200 origin-left ${
              floated
                ? 'top-1.5 text-[11px] font-medium text-indigo-200/90'
                : 'top-3.5 text-sm text-slate-400'
            }`}
          >
            {label}
          </label>
        </div>
        {rightSlot ? <div className="pr-2.5">{rightSlot}</div> : null}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-rose-300 pl-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [phase, setPhase] = useState<SubmitPhase>('idle');
  const [isExiting, setIsExiting] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  // Smooth interactive particle network on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(62, Math.max(28, Math.floor((width * height) / 26000)));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.2 + Math.random() * 1.8,
      depth: 0.4 + Math.random() * 0.9,
      hue: Math.random() > 0.65 ? '56, 189, 248' : Math.random() > 0.4 ? '167, 139, 250' : '129, 140, 248',
    }));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const px = pointerRef.current.x * 24;
      const py = pointerRef.current.y * 24;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const drawX = p.x + px * p.depth;
        const drawY = p.y + py * p.depth;

        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${0.42 * p.depth})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const qx = q.x + px * q.depth;
          const qy = q.y + py * q.depth;
          const dx = drawX - qx;
          const dy = drawY - qy;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(qx, qy);
            ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - dist / 130) * 0.14})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    pointerRef.current = { x: nx, y: ny };
    setParallax({ x: nx, y: ny });
  };

  const resetMouse = () => {
    pointerRef.current = { x: 0, y: 0 };
    setParallax({ x: 0, y: 0 });
  };

  const completeAuth = (session: UserSession) => {
    setPhase('loading');
    window.setTimeout(() => {
      setPhase('success');
      window.setTimeout(() => {
        setIsExiting(true);
        window.setTimeout(() => {
          onAuthenticated(session);
        }, 420);
      }, 480);
    }, 650);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;

    const nextErrors: { name?: string; email?: string; password?: string } = {};
    if (mode === 'signup' && fullName.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const derivedName =
      mode === 'signup'
        ? fullName.trim()
        : email
            .trim()
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());

    completeAuth({
      id: `user-${Date.now()}`,
      name: derivedName || 'Alex Mercer',
      email: email.trim().toLowerCase(),
      initials: getInitials(derivedName || 'Alex Mercer'),
      provider: 'email',
      signedInAt: new Date().toISOString(),
    });
  };

  const handleGoogleDemo = () => {
    if (phase !== 'idle') return;
    setErrors({});
    completeAuth({
      id: 'user-google-demo',
      name: 'Maya Patel',
      email: 'maya.patel@university.edu',
      initials: 'MP',
      provider: 'google',
      signedInAt: new Date().toISOString(),
    });
  };

  const handleQuickDemo = () => {
    if (phase !== 'idle') return;
    setErrors({});
    setMode('signin');
    setEmail('alex.morgan@studyai.app');
    setPassword('study2026');
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetMouse}
      animate={
        isExiting
          ? { opacity: 0, scale: 1.08, filter: 'blur(10px)' }
          : { opacity: 1, scale: 1, filter: 'blur(0px)' }
      }
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-4 sm:p-6 bg-[#0B1020] text-white"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 20% 15%, rgba(79, 70, 229, 0.32) 0%, transparent 52%), radial-gradient(ellipse at 82% 85%, rgba(124, 58, 237, 0.28) 0%, transparent 55%), linear-gradient(145deg, #0B1020 0%, #121738 48%, #1E1B4B 100%)',
      }}
    >
      {/* Subtle coordinate grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Glowing Ambient Orbs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-600/25 blur-[110px] orb-drift-a" />
      <div className="pointer-events-none absolute -bottom-28 right-8 w-[460px] h-[460px] rounded-full bg-violet-600/24 blur-[120px] orb-drift-b" />
      <div className="pointer-events-none absolute top-1/3 right-1/4 w-[280px] h-[280px] rounded-full bg-cyan-500/18 blur-[95px] orb-drift-c" />

      {/* Interactive Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Floating 3D Geometric Learning Objects (Desktop & Tablet Landscape) */}
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block perspective-1200"
        aria-hidden="true"
      >
        {/* 3D Orbital Atom / AI Core — Bottom Left */}
        <div
          className="absolute bottom-[14%] left-[9%] w-48 h-48 flex items-center justify-center transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x * -22}px, ${parallax.y * -18}px, 0)`,
          }}
        >
          <div className="relative w-full h-full preserve-3d flex items-center justify-center">
            <div className="absolute inset-2 rounded-full border border-indigo-400/35 orbit-ring-a">
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.9)]" />
            </div>
            <div className="absolute inset-4 rounded-full border border-violet-400/35 orbit-ring-b">
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-indigo-300 shadow-[0_0_14px_rgba(165,180,252,0.9)]" />
            </div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-[0_0_40px_rgba(99,102,241,0.55)] rotate-12 flex items-center justify-center border border-white/30">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* 3D Floating Flashcard Stack — Top Left */}
        <div
          className="absolute top-[16%] left-[7%] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x * -30}px, ${parallax.y * -22}px, 0)`,
          }}
        >
          <div className="float-3d-a relative w-56">
            <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-violet-300/15 bg-violet-500/10 backdrop-blur-sm -rotate-3" />
            <div className="relative rounded-2xl border border-white/18 bg-white/[0.08] backdrop-blur-xl p-4 shadow-2xl shadow-indigo-950/50">
              <div className="flex items-center justify-between text-[11px] text-indigo-200/80 mb-2">
                <span className="flex items-center gap-1.5 font-medium">
                  <Layers className="w-3.5 h-3.5 text-cyan-300" />
                  Flashcard Deck
                </span>
                <span className="font-mono tabular-nums text-emerald-300">94%</span>
              </div>
              <p className="text-sm font-medium text-white leading-snug">
                What drives ATP synthase across the inner mitochondrial membrane?
              </p>
              <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-slate-300/80">
                Proton motive force · 12 cards
              </div>
            </div>
          </div>
        </div>

        {/* 3D Floating Study Summary Sheet — Top Right */}
        <div
          className="absolute top-[17%] right-[7%] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x * 28}px, ${parallax.y * -20}px, 0)`,
          }}
        >
          <div className="float-3d-b w-60 rounded-2xl border border-white/18 bg-white/[0.08] backdrop-blur-xl p-4 shadow-2xl shadow-indigo-950/50">
            <div className="flex items-center gap-2 text-[11px] text-indigo-200/85 font-medium mb-3">
              <BookOpen className="w-3.5 h-3.5 text-violet-300" />
              <span>AI Summary Ready</span>
            </div>
            <div className="space-y-2">
              <div className="h-2.5 w-3/4 rounded-full bg-white/30" />
              <div className="h-2 w-full rounded-full bg-white/15" />
              <div className="h-2 w-5/6 rounded-full bg-white/15" />
              <div className="h-2 w-2/3 rounded-full bg-indigo-300/35" />
            </div>
            <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300/80">
              <span>Key definitions extracted</span>
              <span className="font-mono tabular-nums text-cyan-300">6</span>
            </div>
          </div>
        </div>

        {/* 3D Floating Analytics Mini Card — Bottom Right */}
        <div
          className="absolute bottom-[16%] right-[8%] transition-transform duration-300 ease-out"
          style={{
            transform: `translate3d(${parallax.x * 24}px, ${parallax.y * 20}px, 0)`,
          }}
        >
          <div className="float-3d-a w-56 rounded-2xl border border-white/18 bg-white/[0.08] backdrop-blur-xl p-4 shadow-2xl shadow-indigo-950/50">
            <div className="flex items-center justify-between text-[11px] text-indigo-200/85 mb-3">
              <span className="flex items-center gap-1.5 font-medium">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
                Mastery Trend
              </span>
              <span className="font-mono tabular-nums text-emerald-300">+14%</span>
            </div>
            <div className="flex items-end gap-2 h-14 px-1">
              {[42, 55, 49, 68, 76, 88].map((v, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-md bg-gradient-to-t from-indigo-500/70 to-cyan-300/80"
                  style={{ height: `${v}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Centered Glassmorphic 3D-Tilt Login Card */}
      <div className="relative z-10 w-full max-w-[430px] perspective-1200">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl border border-white/18 bg-slate-900/55 backdrop-blur-xl shadow-[0_28px_80px_-20px_rgba(0,0,0,0.65),0_0_0_1px_rgba(129,140,248,0.12)] p-7 sm:p-8 transition-transform duration-200 ease-out"
          style={{
            transform: `rotateX(${parallax.y * -4}deg) rotateY(${parallax.x * 5}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Subtle top specular highlight */}
          <div
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-indigo-300/70 to-transparent"
            aria-hidden="true"
          />

          {/* Brand Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <StudyLogo className="w-12 h-12 mb-3.5" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              StudyAI
            </h1>
            <p className="text-sm text-slate-300/90 mt-1 max-w-xs text-balance">
              Turn notes into summaries, flashcards, quizzes, and adaptive study plans.
            </p>
          </div>

          {/* Segmented Mode Switch */}
          <div className="relative grid grid-cols-2 p-1 rounded-xl bg-white/[0.06] border border-white/10 mb-6">
            {(['signin', 'signup'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => switchMode(tab)}
                  className={`relative z-10 py-2 text-sm font-medium rounded-lg transition-colors duration-200 whitespace-nowrap ${
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="authTabIndicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-950/50"
                    />
                  )}
                  {tab === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              );
            })}
          </div>

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AnimatePresence initial={false} mode="popLayout">
              {mode === 'signup' && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <FloatingInput
                    id="auth-name"
                    label="Full Name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(v) => {
                      setFullName(v);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    icon={<User className="w-4 h-4" />}
                    error={errors.name}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <FloatingInput
              id="auth-email"
              label="Email Address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(v) => {
                setEmail(v);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              icon={<Mail className="w-4 h-4" />}
              error={errors.email}
            />

            <FloatingInput
              id="auth-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(v) => {
                setPassword(v);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              icon={<Lock className="w-4 h-4" />}
              error={errors.password}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <button
              type="submit"
              disabled={phase !== 'idle'}
              className={`w-full mt-1 py-3 px-4 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                phase === 'success'
                  ? 'bg-emerald-600 shadow-lg shadow-emerald-600/30'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/30 active:scale-[0.99]'
              } disabled:cursor-not-allowed`}
            >
              {phase === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'signin' ? 'Signing you in...' : 'Creating account...'}</span>
                </>
              ) : phase === 'success' ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Welcome to StudyAI</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5 text-xs text-slate-400">
            <span className="h-px flex-1 bg-white/12" />
            <span>or continue quickly</span>
            <span className="h-px flex-1 bg-white/12" />
          </div>

          {/* Demo Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={phase !== 'idle'}
              onClick={handleGoogleDemo}
              className="py-2.5 px-3 rounded-xl border border-white/14 bg-white/[0.06] hover:bg-white/[0.11] text-xs font-medium text-white flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
            <button
              type="button"
              disabled={phase !== 'idle'}
              onClick={handleQuickDemo}
              className="py-2.5 px-3 rounded-xl border border-indigo-400/35 bg-indigo-500/15 hover:bg-indigo-500/25 text-xs font-medium text-indigo-100 flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <span>Try Demo Account</span>
            </button>
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Demo sign-in stores your session locally in this browser.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
