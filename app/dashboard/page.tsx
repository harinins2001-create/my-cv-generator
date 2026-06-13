"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios"; // 👈 API කෝල් කරන්න axios ඉම්පෝට් කරගත්තා

export default function OverviewDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true); // 👈 ඩේටා එනකන් ලෝඩින් ස්ටේට් එකක් හැදුවා

  // 🔄 MongoDB එකේ සේව් කරපු දත්ත API එකෙන් කියවා ගැනීම
  useEffect(() => {
  const fetchDashboardData = async () => {
    const userEmail = localStorage.getItem("userEmail"); 
    
    if (!userEmail) {
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get("http://localhost:8080/api/profile/me", {
        headers: { "X-User-Email": userEmail } 
      });

      if (response.data && Object.keys(response.data).length > 0) {
        // 🛠️ මෙතනදී අපි බලනවා localStorage එකේ ඉමේජ් එකක් තියෙනවාද කියලා
        const localImage = localStorage.getItem("userProfileImage");
        
        if (localImage) {
          // බැක්-එන්ඩ් එකෙන් ආපු ඩේටා වලට localImage එක එකතු කරනවා
          response.data.profileImage = localImage;
        }

        setProfile(response.data);
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);

  // ⏳ ඩේටා බැක්-එන්ඩ් එකෙන් එනකම් පෙන්වන පොඩි Loading ස්ක්‍රීන් එකක්
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center bg-white border rounded-2xl shadow-sm mt-10">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-500 text-sm font-medium">Loading your profile from MongoDB...</p>
      </div>
    );
  }

  // 📋 කිසිම දත්තයක් නැත්නම් පෙන්වන Empty State එක
  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center bg-white border rounded-2xl shadow-sm mt-10">
        <div className="text-5xl mb-4">📋</div>
        <h3 className="text-xl font-bold text-slate-800">No Profile Data Found</h3>
        <p className="text-gray-500 text-sm mt-1 mb-6">You haven't setup your profile details yet. Please fill the details first.</p>
        <Link href="/dashboard/profile" className="px-5 py-2.5 bg-indigo-600 text-white font-semibold text-sm rounded-xl hover:bg-indigo-700 shadow transition">
          ✏️ Setup Profile Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden mb-10 animate-fadeIn mt-10">
      
      {/* Top Professional Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-8 text-white flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-full border-4 border-indigo-500/30 overflow-hidden bg-slate-800 flex items-center justify-center shadow-md">
          {profile.profileImage ? (
            <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-400 text-3xl">👤</span>
          )}
        </div>
        <div className="text-center sm:text-left flex-1 space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            {profile.basicInfo?.firstName} {profile.basicInfo?.middleName} {profile.basicInfo?.surname}
          </h2>
          <p className="text-indigo-400 font-medium text-sm">Professional Software Engineer</p>
          <p className="text-xs text-slate-300 max-w-xl">📍 {profile.basicInfo?.address || "No address provided"}</p>
          
          {/* Social Profiles Badges */}
          <div className="flex justify-center sm:justify-start gap-3 pt-2">
            {profile.socialLinks?.github && (
              <a href={profile.socialLinks.github} target="_blank" rel="noreferrer" className="px-3 py-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition flex items-center gap-1">
                💻 GitHub
              </a>
            )}
            {profile.socialLinks?.linkedin && (
              <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" className="px-3 py-1 bg-indigo-900 border border-indigo-800 hover:bg-indigo-800 text-indigo-200 text-xs font-bold rounded-lg transition flex items-center gap-1">
                🔗 LinkedIn
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        {/* Quick Meta Grid: Personal Details & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Block: Bio Data */}
          <div className="md:col-span-1 bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Personal Metadata</h4>
            <div className="text-xs space-y-2.5 text-slate-700">
              <p><strong>NIC:</strong> {profile.basicInfo?.nic || "N/A"}</p>
              <p><strong>Marital Status:</strong> {profile.basicInfo?.maritalStatus || "Single"}</p>
              <p><strong>Age:</strong> {profile.basicInfo?.age || "N/A"} Yrs</p>
              <p><strong>Birth Date:</strong> {profile.basicInfo?.birthDate || "N/A"}</p>
              <p className="break-all"><strong>Email:</strong> {profile.basicInfo?.email || "N/A"}</p>
              <p><strong>Phone:</strong> {profile.basicInfo?.phoneNo || "N/A"}</p>
            </div>
          </div>

          {/* Right Block: Skills Sets */}
          <div className="md:col-span-2 space-y-5">
            <div>
              <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Technical Core Stack</h4>
              <div className="flex flex-wrap gap-1.5">
                {profile.technicalSkills?.length > 0 ? profile.technicalSkills.map((s: string) => (
                  <span key={s} className="px-2.5 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm">{s}</span>
                )) : <span className="text-xs text-gray-400 italic">No technical skills configured.</span>}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider mb-2">Selected Soft Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {profile.softSkills?.length > 0 ? profile.softSkills.map((s: string) => (
                  <span key={s} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-lg">{s}</span>
                )) : <span className="text-xs text-gray-400 italic">No soft skills configured.</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Section: Work vs Higher Education */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-6">
          
          {/* Work Experiences */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-1">💼 Professional Experience</h3>
            {profile.workExperience?.some((w: any) => w.companyName) ? profile.workExperience.map((w: any, i: number) => w.companyName && (
              <div key={i} className="border-l-2 border-indigo-500 pl-3 py-1 space-y-0.5">
                <h4 className="text-sm font-bold text-slate-800">{w.designation}</h4>
                <p className="text-xs font-medium text-slate-600">{w.companyName}</p>
                <p className="text-[10px] text-gray-400">{w.startDate} — {w.endDate || "Present"}</p>
              </div>
            )) : <p className="text-xs text-gray-400 italic">No work history mentioned yet.</p>}
          </div>

          {/* Academic Profile */}
          <div className="space-y-4">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-1">🎓 Higher Education</h3>
              {profile.education?.some((e: any) => e.university) ? profile.education.map((e: any, i: number) => e.university && (
                <div key={i} className="border-l-2 border-slate-400 pl-3 py-1 space-y-0.5">
                  <h4 className="text-sm font-bold text-slate-800">{e.degreeName}</h4>
                  <p className="text-xs text-slate-600">{e.university}</p>
                  <p className="text-[10px] text-gray-400">{e.startDate} — {e.endDate}</p>
                </div>
              )) : <p className="text-xs text-gray-400 italic">No higher academic records listed.</p>}
            </div>

            {/* A/L Marks Card */}
            {profile.advancedLevel?.school && (
              <div className="bg-slate-50 p-3 rounded-xl border border-gray-200">
                <h4 className="text-xs font-bold text-slate-700">🏫 A/L: {profile.advancedLevel.school} ({profile.advancedLevel.year})</h4>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {profile.advancedLevel.subjects?.map((sub: any, idx: number) => sub.subjectName && (
                    <div key={idx} className="bg-white px-2 py-1 border border-gray-100 rounded-lg text-center shadow-xs">
                      <p className="text-[10px] text-gray-500 truncate">{sub.subjectName}</p>
                      <p className="text-xs font-bold text-indigo-600">{sub.result}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Referees Profile Section */}
        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b pb-2 mb-3">👥 Non-Related Referees</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.referees?.some((r: any) => r.name) ? profile.referees.map((r: any, i: number) => r.name && (
              <div key={i} className="bg-slate-50/60 border border-slate-200/70 p-4 rounded-xl space-y-1">
                <h4 className="text-sm font-bold text-slate-800">{r.name}</h4>
                <p className="text-xs text-indigo-600 font-medium">{r.designation} @ {r.company}</p>
                <div className="text-[11px] text-slate-500 pt-1 space-y-0.5 border-t border-dashed mt-2">
                  <p>📞 {r.phone}</p>
                  <p>✉️ {r.email}</p>
                </div>
              </div>
            )) : <p className="text-xs text-gray-400 italic">No corporate referees provided.</p>}
          </div>
        </div>

      </div>
    </div>
  );
}