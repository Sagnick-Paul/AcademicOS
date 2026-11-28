"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/hooks/useAuth";
import { useTheme } from "@/lib/context/ThemeContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Notification } from "@/components/ui/Notification";

// --- Sub-components ---

const Logo = () => (
  <div className="flex items-center gap-2 font-semibold text-xl tracking-tight text-white transition-opacity duration-700 animate-fade-in-up">
    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
      <span className="text-white text-xs font-bold">AO</span>
    </div>
    <span className="text-white">
      Academic<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">OS</span>
    </span>
  </div>
);

const Hero = () => (
  <div className="flex flex-col gap-6 max-w-[560px] w-full">
    <span className="text-blue-400 text-xs font-bold tracking-[0.2em] uppercase animate-fade-in-up [animation-delay:100ms] opacity-0">
      Your Academic Journey, Supercharged
    </span>
    <h1 className="text-5xl lg:text-6xl font-bold text-white leading-[1.05] tracking-tight animate-fade-in-up [animation-delay:200ms] opacity-0">
      Learn Smarter. <br />
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400">
        Achieve More.
      </span>
    </h1>
    <p className="text-slate-400 text-base lg:text-lg leading-relaxed animate-fade-in-up [animation-delay:300ms] opacity-0">
      AcademicOS brings your courses, documents, and AI together in one powerful platform.
      Study smarter, stay organized, and reach your goals faster.
    </p>
  </div>
);

const FeatureGrid = () => {
  const features = [
    {
      title: "Organize Your Courses",
      desc: "Track progress, access resources, never miss a deadline.",
      icon: "📚",
    },
    {
      title: "Build Your Library",
      desc: "Store, search and manage all your study materials.",
      icon: "📁",
    },
    {
      title: "AI-Powered Chat",
      desc: "Get instant answers with source-backed explanations.",
      icon: "✨",
    },
    {
      title: "Track & Improve",
      desc: "Understand your progress and perform better.",
      icon: "📈",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-6 mt-10 animate-fade-in-up [animation-delay:400ms] opacity-0 max-w-[600px]">
      {features.map((f, i) => (
        <div key={i} className="flex gap-3 group cursor-default">
          <div className="w-9 h-9 shrink-0 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-lg shadow-inner transition-all group-hover:bg-blue-500/20 group-hover:scale-110">
            {f.icon}
          </div>
          <div className="flex flex-col">
            <h3 className="text-white font-medium text-sm whitespace-nowrap">{f.title}</h3>
            <p className="text-slate-500 text-xs leading-snug mt-0.5">{f.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

const ProductVisualization = () => (
  <div className="absolute left-[30%] top-[20%] w-[35%] h-[60%] pointer-events-none z-0">
    {/* Ambient Glow behind the visualization */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full" />

    {/* Panel 1: Courses */}
    <div className="absolute top-0 left-0 w-56 p-3 rounded-2xl bg-[#14233d]/80 backdrop-blur-md border border-blue-500/20 shadow-2xl animate-float-slow">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
        <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
        <span className="ml-1 text-[9px] text-slate-400 font-medium">My Courses</span>
      </div>
      <div className="space-y-2">
        {[
          { name: "Power Electronics", p: "68%" },
          { name: "Digital Signal Processing", p: "54%" },
          { name: "Control Systems", p: "61%" },
        ].map((c, i) => (
          <div key={i} className="space-y-1">
            <div className="flex justify-between text-[9px] text-slate-300">
              <span className="truncate mr-1">{c.name}</span>
              <span>{c.p}</span>
            </div>
            <div className="h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                style={{ width: c.p }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Panel 2: Document */}
    <div className="absolute top-24 right-0 w-44 p-3 rounded-2xl bg-[#14233d]/80 backdrop-blur-md border border-blue-500/20 shadow-2xl animate-float-medium">
      <div className="flex items-center gap-3">
        <div className="w-10 h-12 bg-blue-500/20 rounded border border-blue-500/30 flex items-center justify-center text-lg">
          📄
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[11px] text-white font-medium truncate">Electronics Notes.pdf</span>
          <span className="text-[9px] text-slate-500">24 MB • PDF</span>
        </div>
      </div>
    </div>

    {/* Panel 3: AI Chat */}
    <div className="absolute bottom-10 left-12 w-64 p-3 rounded-2xl bg-[#14233d]/80 backdrop-blur-md border border-blue-500/20 shadow-2xl animate-float-gentle">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-5 h-5 bg-indigo-500/20 rounded-full flex items-center justify-center text-xs">✨</div>
        <span className="text-[10px] text-slate-400 font-medium">AI Assistant</span>
      </div>
      <div className="bg-white/5 rounded-lg p-2 border border-white/5">
        <div className="flex items-center gap-2 text-slate-400">
          <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
          <span className="text-[10px] italic">Ask anything about your coursework...</span>
        </div>
      </div>
    </div>
  </div>
);

const StyledCheckbox = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <div
    onClick={() => onChange(!checked)}
    className="w-4 h-4 rounded-sm border border-white/20 bg-white/5 cursor-pointer transition-all flex items-center justify-center overflow-hidden group"
  >
    {checked && <div className="w-full h-full bg-blue-500 transition-all" />}
    {!checked && <div className="w-1 h-1 bg-white/20 rounded-full" />}
  </div>
);

const LoginCard = ({
  isLoading,
  error,
  onSubmit,
  setEmail,
  setPassword
}: any) => (
  <div className="w-full max-w-[480px] p-8 rounded-[24px] bg-[#111B2E]/80 backdrop-blur-2xl border border-[#26354D] shadow-2xl animate-fade-in-up [animation-delay:600ms] opacity-0 relative">
    {/* Subtle inner glow */}
    <div className="absolute inset-0 rounded-[24px] bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />

    <div className="relative z-10">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-violet-600 rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-blue-600/20">
          <span className="text-white font-bold text-lg">AO</span>
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
        <p className="text-slate-400 text-sm">Please enter your details to sign in</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 ml-1">Email Address</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none">
              ✉️
            </span>
            <Input
              type="email"
              placeholder="name@university.edu"
              className="pl-10 bg-white/5 border-white/10 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 rounded-xl h-12"
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 ml-1">Password</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm pointer-events-none">
              🔒
            </span>
            <Input
              type="password"
              placeholder="••••••••"
              className="pl-10 bg-white/5 border-white/10 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 rounded-xl h-12"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-300 transition-colors select-none">
            <StyledCheckbox checked={false} onChange={() => {}} />
            <span>Remember me</span>
          </label>
          <Link href="/forgot-password" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full h-[52px] rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-blue-600/20 transition-all active:scale-[0.98] border-none"
        >
          Sign In →
        </Button>
      </form>

      <div className="mt-8 text-center space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-[10px] text-slate-500 uppercase tracking-widest">or</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        <Button
          variant="secondary"
          className="w-full h-12 rounded-xl bg-white/5 border-white/10 text-white hover:bg-white/10 transition-all"
        >
          Continue with Google
        </Button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-slate-400">
          Don't have an account?{" "}
          <Link href="/register" className="text-blue-400 font-semibold hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  </div>
);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid email or password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full bg-[#071225] text-white relative overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Background Visuals */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-[30%] h-[30%] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Theme Toggle */}
      <div className="absolute top-6 right-6 z-50">
        <button
          onClick={toggleTheme}
          className="px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-white text-xs font-medium flex items-center gap-2 transition-all hover:bg-white/10 active:scale-95"
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>
      </div>

      <div className="h-full w-full relative z-10">
        {/* Top Left Branding */}
        <div className="absolute top-6 left-6 lg:left-12 z-20">
          <Logo />
        </div>

        {/* Hero Content Zone */}
        <div className="absolute top-[160px] left-6 lg:left-12 z-20 flex flex-col gap-10 max-w-[600px]">
          <Hero />
          <FeatureGrid />
        </div>

        {/* Floating Visualization Layer */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <ProductVisualization />
        </div>

        {/* Right Section: Login Panel */}
        <div className="absolute right-0 top-0 h-full w-full lg:w-[40%] flex items-center justify-center p-8 lg:p-16 bg-gradient-to-l from-white/[0.02] to-transparent">
          <div className="w-full flex justify-center">
            <LoginCard
              isLoading={isLoading}
              error={error}
              onSubmit={handleLogin}
              setEmail={setEmail}
              setPassword={setPassword}
            />
          </div>
        </div>
      </div>

      {error && (
        <Notification
          message={error}
          type="error"
          duration={5000}
          onClose={() => setError(null)}
        />
      )}
    </div>
  );
}
