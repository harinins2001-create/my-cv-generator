"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",      // 👈 අලුතින් එකතු කළා
    surname: "",        // 👈 අලුතින් එකතු කළා
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // 📝 Validation (හැම ක්ෂේත්‍රයක්ම පුරවලාද බලනවා)
    if (!formData.firstName || !formData.surname || !formData.email || !formData.password || !formData.confirmPassword) {
      setError("All fields are required!");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      setLoading(false);
      return;
    }

    try {
      // 🧼 අලුතින් එකක් හදන නිසා පරණ යූසර් කෙනෙක්ගේ ඩේටා localStorage එකේ ඇත්නම් clear කරනවා
      localStorage.removeItem("userEmail");
      localStorage.removeItem("firstName");

      // 🌐 Spring Boot බැක්-එන්ඩ් එක බලාපොරොත්තු වන පිරිසිදු දත්ත ටික
      const backendPayload = {
        firstName: formData.firstName,
        surname: formData.surname,
        email: formData.email,
        password: formData.password
      };

      const response = await axios.post(
        "http://localhost:8080/api/auth/register-initiate", 
        backendPayload
      );

      console.log("Backend Response:", response.data);
      
      // OTP Verify කරන පේජ් එකට යවනවා
      router.push(`/verify-otp?email=${encodeURIComponent(formData.email)}`);

    } catch (err: any) {
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError("Something went wrong. Please check if the server is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 px-4 py-10">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Create Account</h2>
          <p className="text-sm text-indigo-200 mt-2">
            Get started with your AI-Powered CV Builder
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 text-sm rounded-lg text-center">
            {error}
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* First Name & Surname (Grid එකක් දැම්මා ලස්සන වෙන්න) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-indigo-100">First Name</label>
              <input
                type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John"
                className="mt-1 block w-full px-4 py-2.5 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-indigo-100">Surname</label>
              <input
                type="text" name="surname" value={formData.surname} onChange={handleChange} placeholder="Doe"
                className="mt-1 block w-full px-4 py-2.5 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-100">Email Address</label>
            <input
              type="email" name="email" value={formData.email} onChange={handleChange} placeholder="name@example.com"
              className="mt-1 block w-full px-4 py-3 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-100">Password</label>
            <input
              type="password" name="password" value={formData.password} onChange={handleChange} placeholder="••••••••"
              className="mt-1 block w-full px-4 py-3 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-100">Confirm Password</label>
            <input
              type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••"
              className="mt-1 block w-full px-4 py-3 bg-slate-900/50 border border-indigo-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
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
              "Sign Up"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-sm text-indigo-200 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-white hover:underline">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}