"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Sidebar එකේ තියෙන ලින්ක්ස් ටික ලේසියෙන් track කරන්න array එකක් හදාගමු
  const menuItems = [
    { name: "Overview", path: "/dashboard", icon: "📊" },
    { name: "Manage Profile", path: "/dashboard/profile", icon: "👤" },
    { name: "Download CV", path: "/dashboard/download-cv", icon: "📄" },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      
      {/* 📱 MOBILE NAVBAR */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center shadow-md">
        <h1 className="text-xl font-bold tracking-wider text-indigo-400">DevCV AI</h1>
        <button 
          onClick={() => setIsMobileOpen(!isMobileOpen)} 
          className="text-2xl focus:outline-none"
        >
          {isMobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* 🏢 SIDEBAR COMPONENT (Desktop & Mobile) */}
      <aside className={`
        ${isMobileOpen ? "block" : "hidden"} 
        md:block w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between shadow-xl z-20 transition-all duration-300 ease-in-out
      `}>
        <div>
          {/* Logo Section */}
          <div className="hidden md:flex p-6 border-b border-slate-800">
            <h1 className="text-2xl font-black tracking-wider text-indigo-400">DevCV <span className="text-white text-sm font-normal">AI</span></h1>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsMobileOpen(false)} // Mobile වලදී click කලාම sidebar එක close වෙන්න
                  className={`flex items-center space-x-4 px-4 py-3 rounded-xl font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User / Logout Section */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                SE
              </div>
              <div>
                <p className="text-sm font-semibold truncate max-w-[120px]">Developer</p>
                <span className="text-xs text-emerald-400 font-medium">● Active</span>
              </div>
            </div>
            <Link 
              href="/login" 
              className="text-slate-400 hover:text-red-400 text-sm font-medium transition"
              title="Logout"
            >
              🚪
            </Link>
          </div>
        </div>
      </aside>

      {/* 📂 MAIN CONTENT AREA */}
      <main className="flex-1 p-6 md:p-10 max-h-screen overflow-y-auto">
        {children}
      </main>

    </div>
  );
}