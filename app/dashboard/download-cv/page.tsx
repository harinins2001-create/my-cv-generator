"use client";

import React, { useEffect, useState } from "react";
import axios from "axios"; // 👈 API කෝල් කරන්න axios ඉම්පෝට් කළා

export default function DownloadCvPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true); // 👈 ඩේටා එනකන් ලෝඩින් ස්ටේට් එකක් හැදුවා

  // 🔄 MongoDB සහ LocalStorage එකෙන් දත්ත එකතු කර කියවා ගැනීම
  useEffect(() => {
    const fetchCvData = async () => {
      const userEmail = localStorage.getItem("userEmail");
      
      if (!userEmail) {
        setLoading(false);
        return;
      }

      try {
        // 🌐 1. Spring Boot එකෙන් MongoDB එකේ තියෙන යූසර්ගේ ඩේටා ටික ගන්නවා
        const response = await axios.get("http://localhost:8080/api/profile/me", {
          headers: { "X-User-Email": userEmail }
        });

        if (response.data && Object.keys(response.data).length > 0) {
          const cvData = response.data;

          // 📷 2. LocalStorage එකේ සේව් කරපු Image එකක් ඇත්නම් ඒකත් CV එකට සෙට් කරනවා
          const localImage = localStorage.getItem("userProfileImage");
          if (localImage) {
            cvData.profileImage = localImage;
          }

          setProfile(cvData);
        }
      } catch (err) {
        console.error("Error loading CV data from MongoDB:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCvData();
  }, []);

  // Browser එකේ print window එක open කරලා PDF එකක් විදිහට save කරන්න සලස්වනවා
  const handleDownloadPDF = () => {
    window.print();
  };

  // ⏳ ඩේටා එනකම් පෙන්වන Loading ස්ක්‍රීන් එක
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center bg-white border rounded-2xl shadow-sm mt-10">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-gray-500 text-sm font-medium">Preparing your CV preview from MongoDB...</p>
      </div>
    );
  }

  // 📄 කිසිම දත්තයක් නැත්නම් පෙන්වන Empty State එක
  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-10 text-center bg-white border rounded-2xl shadow-sm mt-10">
        <div className="text-5xl mb-4">📄</div>
        <h3 className="text-xl font-bold text-slate-800">No Profile Data to Generate CV</h3>
        <p className="text-gray-500 text-sm mt-1 mb-6">Please fill your details in the 'Manage Profile' tab first.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-10">
      
      {/* 📥 DOWNLOAD CONTROLS BAR (මෙය PDF එකට ප්‍රින්ට් වෙන්නේ නැත - non-printable) */}
      <div className="print:hidden bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-lg">
        <div>
          <h3 className="font-bold text-base">Your Professional SE Resume is Ready!</h3>
          <p className="text-xs text-slate-300">Review the printable preview below and click download.</p>
        </div>
        <button
          onClick={handleDownloadPDF}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow transition duration-150 transform hover:-translate-y-0.5 active:translate-y-0"
        >
          🖨️ Download as PDF
        </button>
      </div>

      {/* 📄 THE PRINTABLE CV CONTAINER */}
      <div className="bg-white border border-gray-200 shadow-2xl p-8 md:p-12 rounded-xl text-slate-800 font-sans print:border-0 print:shadow-none print:p-0 max-w-[210mm] mx-auto min-h-[297mm]">
        
        {/* CV HEADER SECTION */}
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start border-b-2 border-slate-800 pb-6 gap-6">
          
          {/* Profile Image (CV එකට පෙනෙන්න අලුතින් එකතු කළා මචං 👤) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 flex-1">
            {profile.profileImage && (
              <div className="w-20 h-20 rounded-full overflow-hidden border border-gray-300 bg-slate-100 flex-shrink-0">
                <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="space-y-1.5 text-center sm:text-left">
              <h1 className="text-3xl font-black tracking-tight text-slate-900 uppercase">
                {profile.basicInfo?.firstName} {profile.basicInfo?.middleName} {profile.basicInfo?.surname}
              </h1>
              <h2 className="text-lg font-bold text-indigo-700 tracking-wide uppercase">
                Software Engineer
              </h2>
              <p className="text-xs text-slate-600 max-w-lg leading-relaxed">
                📍 {profile.basicInfo?.address || "No address provided"}
              </p>
            </div>
          </div>

          {/* Contact Details Column */}
          <div className="text-xs space-y-1 text-slate-700 text-center sm:text-right font-medium min-w-[200px] pt-2">
            <p>✉️ {profile.basicInfo?.email}</p>
            <p>📞 {profile.basicInfo?.phoneNo}</p>
            {profile.socialLinks?.github && (
              <p>💻 <a href={profile.socialLinks.github} target="_blank" rel="noreferrer" className="hover:underline">{profile.socialLinks.github.replace("https://", "")}</a></p>
            )}
            {profile.socialLinks?.linkedin && (
              <p>🔗 <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:underline">{profile.socialLinks.linkedin.replace("https://", "")}</a></p>
            )}
          </div>
        </div>

        {/* CV BODY GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          
          {/* LEFT SIDE COLUMN (Skills & Meta Info) */}
          <div className="md:col-span-1 space-y-6">
            
            {/* Technical Skills Stack */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-3">
                Technical Expertise
              </h3>
              <div className="flex flex-wrap gap-1">
                {profile.technicalSkills?.length > 0 ? profile.technicalSkills.map((skill: string) => (
                  <span key={skill} className="px-2 py-0.5 border border-slate-300 text-[11px] font-semibold text-slate-700 rounded bg-slate-50">
                    {skill}
                  </span>
                )) : <span className="text-xs text-gray-400 italic">None</span>}
              </div>
            </div>

            {/* Soft Skills Stack */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-3">
                Core Soft Skills
              </h3>
              <ul className="text-xs space-y-1 text-slate-600 list-disc list-inside font-medium">
                {profile.softSkills?.length > 0 ? profile.softSkills.map((skill: string) => (
                  <li key={skill}>{skill}</li>
                )) : <li className="text-xs text-gray-400 italic">None</li>}
              </ul>
            </div>

            {/* Personal Details */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-3">
                Personal Information
              </h3>
              <div className="text-[11px] space-y-1.5 text-slate-600 font-medium">
                <p><span className="text-slate-400">NIC:</span> {profile.basicInfo?.nic || "N/A"}</p>
                <p><span className="text-slate-400">Status:</span> {profile.basicInfo?.maritalStatus || "Single"}</p>
                <p><span className="text-slate-400">Age:</span> {profile.basicInfo?.age ? `${profile.basicInfo.age} Yrs` : "N/A"}</p>
                <p><span className="text-slate-400">Birth Date:</span> {profile.basicInfo?.birthDate || "N/A"}</p>
              </div>
            </div>

          </div>

          {/* RIGHT SIDE COLUMN (Work Experience & Education) */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Work History Timeline */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-2">
                Work Experience
              </h3>
              {profile.workExperience?.some((work: any) => work.companyName) ? profile.workExperience.map((work: any, idx: number) => work.companyName && (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-start text-xs">
                    <h4 className="font-bold text-slate-900">{work.designation}</h4>
                    <span className="text-slate-400 font-medium text-[10px]">{work.startDate} — {work.endDate || "Present"}</span>
                  </div>
                  <p className="text-xs text-indigo-700 font-semibold">{work.companyName}</p>
                </div>
              )) : <p className="text-xs text-gray-400 italic">No work experience listed.</p>}
            </div>

            {/* Higher Academic Background */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-2">
                Education
              </h3>
              {profile.education?.some((edu: any) => edu.university) ? profile.education.map((edu: any, idx: number) => edu.university && (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-start text-xs">
                    <h4 className="font-bold text-slate-900">{edu.degreeName}</h4>
                    <span className="text-slate-400 font-medium text-[10px]">{edu.startDate} — {edu.endDate}</span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">{edu.university}</p>
                </div>
              )) : <p className="text-xs text-gray-400 italic">No higher education listed.</p>}
            </div>

            {/* School Education (A/L) */}
            {profile.advancedLevel?.school && (
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-3">
                  Secondary Education
                </h3>
                <div className="text-xs space-y-1">
                  <h4 className="font-bold text-slate-800">G.C.E. Advanced Level ({profile.advancedLevel.year})</h4>
                  <p className="text-slate-500 font-medium text-[11px] mb-2">{profile.advancedLevel.school}</p>
                  
                  {/* Results Sub-grid */}
                  <div className="grid grid-cols-3 gap-2 max-w-sm">
                    {profile.advancedLevel.subjects?.map((sub: any, idx: number) => sub.subjectName && (
                      <div key={idx} className="bg-slate-50 p-1.5 border rounded border-slate-200 text-center">
                        <p className="text-[9px] text-slate-500 font-medium truncate">{sub.subjectName}</p>
                        <p className="text-xs font-bold text-indigo-600">{sub.result}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* References Block */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest border-b pb-1 mb-2">
                References
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.referees?.some((ref: any) => ref.name) ? profile.referees.map((ref: any, idx: number) => ref.name && (
                  <div key={idx} className="text-[11px] text-slate-600 font-medium space-y-0.5">
                    <h4 className="font-bold text-slate-800 text-xs">{ref.name}</h4>
                    <p className="text-indigo-600 font-semibold">{ref.designation}</p>
                    <p className="text-slate-500">{ref.company}</p>
                    <p className="pt-1 text-slate-400">📞 {ref.phone} | ✉️ {ref.email}</p>
                  </div>
                )) : <p className="text-xs text-gray-400 italic">References available upon request.</p>}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}