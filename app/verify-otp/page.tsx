"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios"; // 👈 Axios එක import කරගත්තා

// Next.js 13/14/15 වල useSearchParams පාවිච්චි කරද්දී build error එකක් එන එක නවත්තන්න 
// මුළු component එකම Suspense එකක් ඇතුළට දාන්න ඕනේ. ඒ නිසා අපි ප්‍රධාන වැඩේ වෙනම කරනවා.
function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // URL එකෙන් email parameter එක ගන්නවා (කලින් register පිටුවෙන් එවපු)
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  // හැම input box එකකටම focus එක මාරු කරන්න refs පාවිච්ចි කරනවා
  const inputRefs = useRef<HTMLInputElement[]>([]);

  useEffect(() => {
    // පිටුව load වෙද්දීම පළවෙනි box එකට focus කරනවා
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return; // ඉලක්කම් විතරක්මයි ගන්න දෙන්නේ

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // අකුරක් type කරපු ගමන් ඊළඟ box එකට focus එක යවනවා
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    // Backspace එබුවොත් කලින් box එකට focus එක යවනවා
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const otpCode = otp.join("");

    if (otpCode.length < 6) {
      setError("Please enter the full 6-digit OTP code.");
      return;
    }

    setLoading(true);

    try {
      // 🌐 Spring Boot බැක්-එන්ඩ් එකේ register-verify එකට දත්ත යවනවා
      const response = await axios.post("http://localhost:8080/api/auth/register-verify", {
        email: email,
        otp: otpCode
      });

      console.log("OTP Verification Response:", response.data);

      // සාර්ථකව OTP verify වුණාම කෙලින්ම Login පිටුවට යවනවා
      // verified=true parameter එක යවන්නේ login පේජ් එකේ "Account Verified!" කියලා මැසේජ් එකක් දාන්න ඕන නම් බලාගන්නයි
      router.push("/login?verified=true");
    } catch (err: any) {
      // බැක්-එන්ඩ් එකෙන් එවන වැරදි (උදා: Invalid OTP! හරි OTP has expired!) UI එකේ පෙන්වනවා
      if (err.response && err.response.data) {
        setError(err.response.data);
      } else {
        setError("Invalid OTP code or server is unreachable. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 px-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl text-center">
        
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Verify Your Email</h2>
          <p className="text-sm text-indigo-200 mt-2">
            We've sent a 6-digit verification code to <br />
            <span className="font-semibold text-white">{email || "your email"}</span>
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 text-sm rounded-lg">
            {error}
          </div>
        )}

        {/* OTP Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center gap-2">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength={1}
                value={data}
                ref={(el) => {
                  if (el) inputRefs.current[index] = el;
                }}
                onChange={(e) => handleChange(e.target, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="w-12 h-14 text-center text-xl font-bold bg-slate-900/60 border border-indigo-500/40 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold rounded-xl shadow-lg transform hover:-translate-y-0.5 active:translate-y-0 transition duration-150 ease-in-out flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              "Verify OTP"
            )}
          </button>
        </form>

        {/* Resend Option */}
        <p className="text-center text-sm text-indigo-200 mt-6">
          Didn't receive the code?{" "}
          <button type="button" className="font-semibold text-white hover:underline focus:outline-none">
            Resend Code
          </button>
        </p>

      </div>
    </div>
  );
}

// 📦 Next.js වල useSearchParams() පාවිච්චි කරද්දී එන Build Error එක මඟහරවා ගන්න Suspense එකකින් Wrap කරනවා
export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}