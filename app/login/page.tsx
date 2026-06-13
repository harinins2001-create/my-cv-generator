"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // User කලින් සාර්ථකව register වෙලා ආවා නම් success message එකක් පෙන්වන්න
  useEffect(() => {
    if (searchParams.get("verified") === "true") {
      setSuccess("Account verified successfully! Please sign in.");
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    try {
      console.log("Logging in with:", formData.email);
      
      // 🌐 Spring Boot බැක්-එන්ඩ් එකේ login API එකට රික්වෙස්ට් එක යවනවා
      const response = await axios.post("http://localhost:8080/api/auth/login", {
        email: formData.email,
        password: formData.password
      });

      console.log("Login Response:", response.data);

      // ❌ localStorage.setItem("token", ...) -> JWT Token එක සේව් කරන කෑල්ල අයින් කළා.
      
      // 🔑 ටෝකන් වෙනුවට බැක්-එන්ඩ් එකෙන් ආපු විස්තර බ්‍රවුසර් එකේ තියාගන්නවා
      // Profile පේජ් එකට ගැලපෙන්න "email" වෙනුවට "userEmail" කියලා දැම්මා මචං 👇
      localStorage.setItem("userEmail", response.data.email);
      localStorage.setItem("firstName", response.data.firstName);

      // සාර්ථකව login වුණාට පස්සේ කෙලින්ම Profile පේජ් එකට යූසර්ව යවනවා
      router.push(`/dashboard/profile`);
      
    } catch (err: any) {
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError("Invalid email or password, or the server is offline.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 px-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Welcome Back</h2>
          <p className="text-sm text-indigo-200 mt-2">
            Sign in to manage your profile and download your CV
          </p>
        </div>

        {/* Success Alert */}
        {success && (
          <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 text-sm rounded-lg text-center">
            {success}
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-indigo-100">Email Address</label>
            <input
              type="email" name="email" value={formData.email} onChange={handleChange} placeholder="name@example.com"
              className="mt-1 block w-full px-4 py-3 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-100">Password</label>
            <input
              type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••"
              className="mt-1 block w-full px-4 py-3 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold rounded-xl shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 transition duration-150 flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-sm text-indigo-200 mt-6">
          Don't have an account?{" "}
          <Link href="/register" className="font-semibold text-white hover:underline">
            Register here
          </Link>
        </p>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}