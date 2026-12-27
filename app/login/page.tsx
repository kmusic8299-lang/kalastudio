"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Mail, Lock, Phone, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

type ThemeKey = "beat22" | "gold" | "purple" | "white";

const THEMES: Record<
  ThemeKey,
  {
    bg: string;
    cardBg: string;
    cardBorder: string;
    inputBg: string;
    subtleText: string;
    accentText: string;
    accentBg: string;
    accentHover: string;
    buttonOutline: string;
    isLight: boolean;
  }
> = {
  beat22: {
    bg: "bg-[#050b1f] text-slate-100",
    cardBg: "bg-[#0b1636]",
    cardBorder: "border-blue-900/50",
    inputBg: "bg-black/30 border-white/15 text-white placeholder:text-slate-400",
    subtleText: "text-slate-400",
    accentText: "text-sky-400",
    accentBg: "bg-blue-500 text-white",
    accentHover: "hover:bg-blue-400",
    buttonOutline: "border-white/15 bg-black/25 text-slate-100 hover:border-white/40",
    isLight: false,
  },
  gold: {
    bg: "bg-zinc-950 text-zinc-100",
    cardBg: "bg-zinc-900",
    cardBorder: "border-zinc-800",
    inputBg: "bg-black/35 border-zinc-800 text-zinc-100 placeholder:text-zinc-500",
    subtleText: "text-zinc-400",
    accentText: "text-amber-400",
    accentBg: "bg-amber-400 text-zinc-950",
    accentHover: "hover:bg-amber-300",
    buttonOutline: "border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500",
    isLight: false,
  },
  purple: {
    bg: "bg-[#0d0618] text-purple-50",
    cardBg: "bg-[#1a0e30]",
    cardBorder: "border-purple-900/60",
    inputBg: "bg-black/35 border-purple-900/60 text-purple-50 placeholder:text-purple-300/50",
    subtleText: "text-purple-200/70",
    accentText: "text-purple-400",
    accentBg: "bg-purple-500 text-white",
    accentHover: "hover:bg-purple-400",
    buttonOutline: "border-purple-800/70 bg-black/25 text-purple-100 hover:border-purple-400",
    isLight: false,
  },
  white: {
    bg: "bg-slate-50 text-slate-900",
    cardBg: "bg-white",
    cardBorder: "border-slate-200 shadow-lg",
    inputBg: "bg-slate-100 border-slate-300 text-slate-900 placeholder:text-slate-500",
    subtleText: "text-slate-500",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600 text-white",
    accentHover: "hover:bg-blue-500",
    buttonOutline: "border-slate-300 bg-slate-50 text-slate-800 hover:border-slate-500",
    isLight: true,
  },
};

function formatPhoneE164(raw: string) {
  const cleaned = raw.replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return `+${cleaned}`;
}

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";

  const [themeKey, setThemeKey] = useState<ThemeKey>("beat22");
  const theme = THEMES[themeKey];

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [selectedMethod, setSelectedMethod] = useState<"none" | "email" | "mobile">(
    initialMode === "signup" ? "none" : "email"
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("kstudio_theme") as ThemeKey | null;
      if (savedTheme && THEMES[savedTheme]) setThemeKey(savedTheme);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const newMode = searchParams.get("mode") === "signup" ? "signup" : "login";
    setMode(newMode);
    setSelectedMethod(newMode === "signup" ? "none" : "email");
    setOtpSent(false);
  }, [searchParams]);

  const handleOAuth = async (provider: "google" | "facebook") => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    if (error) {
      setLoading(false);
      alert(`${provider} authentication error: ${error.message}`);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      setLoading(false);
      if (error) {
        alert("Sign up error: " + error.message);
      } else if (data.session) {
        router.push("/");
      } else {
        alert("Account created successfully! Please check your email to verify your account.");
        router.push("/");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (error) alert("Log in error: " + error.message);
      else router.push("/");
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedPhone = formatPhoneE164(phone.trim());
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });
    setLoading(false);
    if (error) {
      alert("SMS verification error: " + error.message);
    } else {
      setPhone(formattedPhone);
      setOtpSent(true);
      alert("A 6-digit verification code has been sent to your mobile number.");
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const formattedPhone = formatPhoneE164(phone.trim());
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp.trim(),
      type: "sms",
    });
    setLoading(false);
    if (error) alert("Verification error: " + error.message);
    else router.push("/");
  };

  return (
    <main className={`flex min-h-screen flex-col items-center justify-center px-4 py-10 transition-colors duration-300 ${theme.bg}`}>
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link href="/" className={`flex items-center gap-2 text-sm transition hover:opacity-80 ${theme.subtleText}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <div className="flex items-center gap-1.5 font-bold">
          <Sparkles className={`h-5 w-5 ${theme.accentText}`} />
          <span>K Studio</span>
        </div>
      </div>

      <div className={`w-full max-w-md rounded-2xl border p-7 shadow-2xl ${theme.cardBg} ${theme.cardBorder}`}>
        <h1 className="text-2xl font-extrabold">
          {mode === "signup" ? "Create Your Account" : "Welcome Back"}
        </h1>
        <p className={`mt-1 text-sm ${theme.subtleText}`}>
          {mode === "signup"
            ? "Choose how you would like to sign up for K Studio."
            : "Log in to your K Studio account."}
        </p>

        {mode === "signup" && selectedMethod === "none" ? (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleOAuth("google")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <span>Sign up with Google</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleOAuth("facebook")}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#1877F2] py-3 text-sm font-bold text-white transition hover:bg-[#166fe5] disabled:opacity-50"
            >
              <span>Sign up with Facebook</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => setSelectedMethod("email")}
              className={`flex w-full items-center justify-center gap-2.5 rounded-xl border py-3 text-sm font-bold transition ${theme.buttonOutline}`}
            >
              <Mail className="h-4 w-4" />
              <span>Sign up with Email</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => setSelectedMethod("mobile")}
              className={`flex w-full items-center justify-center gap-2.5 rounded-xl border py-3 text-sm font-bold transition ${theme.buttonOutline}`}
            >
              <Phone className="h-4 w-4" />
              <span>Sign up with Mobile</span>
            </button>
          </div>
        ) : (
          <div className="mt-6">
            {mode === "signup" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedMethod("none");
                  setOtpSent(false);
                }}
                className={`mb-4 text-xs font-semibold hover:underline ${theme.accentText}`}
              >
                ← Back to sign-up options
              </button>
            )}

            {mode === "login" && (
              <>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleOAuth("google")}
                    className="flex w-full items-center justify-center rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:opacity-50"
                  >
                    Continue with Google
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleOAuth("facebook")}
                    className="flex w-full items-center justify-center rounded-xl bg-[#1877F2] py-2.5 text-sm font-bold text-white transition hover:bg-[#166fe5] disabled:opacity-50"
                  >
                    Continue with Facebook
                  </button>
                </div>

                <div className={`my-5 flex items-center gap-3 text-xs ${theme.subtleText}`}>
                  <div className="h-px flex-1 bg-current opacity-20" />
                  <span>or log in with</span>
                  <div className="h-px flex-1 bg-current opacity-20" />
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-black/15 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMethod("email");
                      setOtpSent(false);
                    }}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      selectedMethod === "email" ? theme.accentBg : theme.subtleText
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod("mobile")}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      selectedMethod === "mobile" ? theme.accentBg : theme.subtleText
                    }`}
                  >
                    Mobile
                  </button>
                </div>
              </>
            )}

            {selectedMethod === "email" ? (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Email Address</label>
                  <div className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 ${theme.inputBg}`}>
                    <Mail className="h-4 w-4 opacity-60" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Password</label>
                  <div className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 ${theme.inputBg}`}>
                    <Lock className="h-4 w-4 opacity-60" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full rounded-xl py-3 text-sm font-bold transition disabled:opacity-50 ${theme.accentBg} ${theme.accentHover}`}
                >
                  {loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Log In"}
                </button>
              </form>
            ) : !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Mobile Number (10 digits or with +91)</label>
                  <div className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 ${theme.inputBg}`}>
                    <Phone className="h-4 w-4 opacity-60" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full rounded-xl py-3 text-sm font-bold transition disabled:opacity-50 ${theme.accentBg} ${theme.accentHover}`}
                >
                  {loading ? "Sending..." : "Send Verification Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className={`w-full rounded-xl border px-4 py-2.5 text-center text-sm tracking-widest outline-none ${theme.inputBg}`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full rounded-xl py-3 text-sm font-bold transition disabled:opacity-50 ${theme.accentBg} ${theme.accentHover}`}
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>
              </form>
            )}
          </div>
        )}

        <p className={`mt-6 text-center text-xs ${theme.subtleText}`}>
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setSelectedMethod("email");
                }}
                className={`font-bold hover:underline ${theme.accentText}`}
              >
                Log In
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setSelectedMethod("none");
                }}
                className={`font-bold hover:underline ${theme.accentText}`}
              >
                Sign Up
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050b1f]" />}>
      <AuthForm />
    </Suspense>
  );
}