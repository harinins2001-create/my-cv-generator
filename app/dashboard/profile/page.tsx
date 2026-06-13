"use client";

import React, { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import axios from "axios";

const AVAILABLE_TECH_SKILLS = [
  "Java", "Spring Boot", "JavaScript", "TypeScript", "Next.js", "React", "Node.js", 
  "Python", "C#", ".NET", "Go", "PHP", "Laravel", "HTML5/CSS3", "Tailwind CSS",
  "MongoDB", "MySQL", "PostgreSQL", "Docker", "Kubernetes", "AWS", "Git/GitHub", "CI/CD"
];

const AVAILABLE_SOFT_SKILLS = [
  "Communication", "Teamwork", "Problem Solving", "Time Management",
  "Leadership", "Adaptability", "Critical Thinking", "Creativity"
];

export default function ProfilePage() {
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [selectedSoftSkills, setSelectedSoftSkills] = useState<string[]>([]);
  const [selectedTechSkills, setSelectedTechSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const { register, control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      basicInfo: {
        firstName: "", middleName: "", surname: "", nic: "", maritalStatus: "Single",
        age: "", birthDate: "", address: "", email: "", phoneNo: ""
      },
      socialLinks: { github: "", linkedin: "" },
      education: [{ degreeName: "", university: "", startDate: "", endDate: "" }],
      advancedLevel: {
        year: "", school: "",
        subjects: [
          { subjectName: "Combined Mathematics", result: "A" },
          { subjectName: "Physics", result: "A" },
          { subjectName: "Chemistry", result: "A" }
        ]
      },
      workExperience: [{ companyName: "", designation: "", startDate: "", endDate: "" }],
      referees: [
        { name: "", designation: "", company: "", phone: "", email: "" },
        { name: "", designation: "", company: "", phone: "", email: "" }
      ]
    }
  });

  const { fields: eduFields, append: appendEdu, remove: removeEdu } = useFieldArray({ control, name: "education" });
  const { fields: workFields, append: appendWork, remove: removeWork } = useFieldArray({ control, name: "workExperience" });
  const { fields: refereeFields, append: appendReferee, remove: removeReferee } = useFieldArray({ control, name: "referees" });

  // 🔄 1. පේජ් එක load වෙද්දීම localStorage එකේ ඊමේල් එකෙන් MongoDB දත්ත අදිනවා
  useEffect(() => {
    const fetchProfileData = async () => {
      // ❌ const token = localStorage.getItem("token"); -> අයින් කළා
      const userEmail = localStorage.getItem("userEmail"); // 👈 ටෝකන් වෙනුවට userEmail එක ගත්තා
      if (!userEmail) return;

      try {
        const response = await axios.get("http://localhost:8080/api/profile/me", {
          headers: { "X-User-Email": userEmail } // 👈 Custom Header එකක් විදිහට Email එක යවනවා
        });

        // දත්ත තිබේ නම් ෆෝම් එක පුරවනවා
        if (response.data && response.data.basicInfo?.email) {
          reset(response.data);
          if (response.data.technicalSkills) setSelectedTechSkills(response.data.technicalSkills);
          if (response.data.softSkills) setSelectedSoftSkills(response.data.softSkills);
        } else {
          // මුල්ම වතාවට ආපු කෙනෙක් නම් ලොග් වෙන්න පාවිච්චි කරපු Email එක default විදිහට Form එකට දානවා
          setValue("basicInfo.email", userEmail);
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };

    fetchProfileData();
  }, [reset, setValue]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  
  if (file) {
    const reader = new FileReader();
    
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // 💾 localStorage එකේ සේව් කරනවා
      localStorage.setItem("userProfileImage", base64String);
      console.log("Image saved to localStorage successfully!");
    };
    
    // ෆයිල් එක Base64 Text එකක් බවට හරවනවා
    reader.readAsDataURL(file);
  }
};

  const handleSoftSkillToggle = (skill: string) => {
    const updated = selectedSoftSkills.includes(skill) ? selectedSoftSkills.filter(s => s !== skill) : [...selectedSoftSkills, skill];
    setSelectedSoftSkills(updated);
    setValue("softSkills" as any, updated);
  };

  const handleTechSkillToggle = (skill: string) => {
    const updated = selectedTechSkills.includes(skill) ? selectedTechSkills.filter(s => s !== skill) : [...selectedTechSkills, skill];
    setSelectedTechSkills(updated);
    setValue("technicalSkills" as any, updated);
  };

  // 💾 2. SAVE & UPDATE PROFILE (POST REQUEST)
  const onSubmit = async (data: any) => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    const userEmail = localStorage.getItem("userEmail"); // 👈 localStorage එකෙන් Email එක ගන්නවා
    if (!userEmail) {
      setMessage({ type: "error", text: "Session expired. Please log in again." });
      setLoading(false);
      return;
    }

    // ෆෝම් එකේ දත්ත වලට අමතරව, හැම වෙලේම නිවැරදි email එක unique key එක විදිහට object එක ඇතුළටම දානවා
    const finalData = { 
      ...data, 
      email: userEmail, // 👈 MongoDB එකේ query කරන්න ලේසි වෙන්න ප්‍රධාන email එක විදිහට සෙට් කරනවා
      softSkills: selectedSoftSkills, 
      technicalSkills: selectedTechSkills 
    };

    try {
      // Spring Boot API එකට දත්ත යවනවා ටෝකන් නැතුව නිකම්ම email එක header එකේ දාලා
      await axios.post("http://localhost:8080/api/profile/save", finalData, {
        headers: { 
          "X-User-Email": userEmail, // 👈 Custom Header එක
          "Content-Type": "application/json"
        }
      });

      setMessage({ type: "success", text: "Profile updated successfully in MongoDB! 🎉" });
    } catch (err: any) {
      setMessage({ 
        type: "error", 
        text: err.response?.data || "Failed to save profile. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden mb-10 mt-10">
      
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 text-white">
        <h2 className="text-2xl font-bold">Manage CV Profile</h2>
        <p className="text-sm text-indigo-200 mt-1">Setup your software engineer professional details to build a dynamic CV.</p>
      </div>

      {/* 🔔 Success / Error Messages */}
      {message.text && (
        <div className={`m-6 p-4 text-sm rounded-xl text-center font-semibold border ${
          message.type === "success" ? "bg-emerald-50/50 border-emerald-500/40 text-emerald-700" : "bg-red-50/50 border-red-500/40 text-red-700"
        }`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-8">
        
        {/* 📷 1. PROFILE IMAGE */}
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full border-2 border-indigo-500 overflow-hidden bg-slate-200 flex items-center justify-center shadow-inner relative group">
            {profilePreview ? <img src={profilePreview} alt="Preview" className="w-full h-full object-cover" /> : <span className="text-gray-400 text-2xl">👤</span>}
          </div>
          <div className="text-center sm:text-left">
            <h4 className="text-sm font-semibold text-gray-800">Profile Picture</h4>
            <input type="file" accept="image/*" onChange={handleImageChange} className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer" />
          </div>
        </div>

        {/* 👤 2. BASIC INFORMATION */}
        <div>
          <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2"><span>📝</span> Basic Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">First Name</label>
              <input {...register("basicInfo.firstName")} type="text" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Middle Name</label>
              <input {...register("basicInfo.middleName")} type="text" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Surname</label>
              <input {...register("basicInfo.surname")} type="text" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">NIC Number</label>
              <input {...register("basicInfo.nic")} type="text" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Marital Status</label>
              <select {...register("basicInfo.maritalStatus")} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500">
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Birth Date</label>
              <input {...register("basicInfo.birthDate")} type="date" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Age</label>
              <input {...register("basicInfo.age")} type="number" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Email Address</label>
              <input {...register("basicInfo.email")} type="email" readOnly className="mt-1 block w-full p-2.5 border border-gray-300 bg-gray-50 text-gray-500 rounded-xl text-sm outline-none cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Phone No</label>
              <input {...register("basicInfo.phoneNo")} type="text" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs font-semibold text-gray-600 uppercase">Residential Address</label>
            <textarea {...register("basicInfo.address")} rows={2} className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
          </div>
        </div>

        <hr />

        {/* 🌐 3. SOCIAL LINKS */}
        <div>
          <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2"><span>🌐</span> Professional Profiles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">GitHub Profile Link</label>
              <input {...register("socialLinks.github")} type="url" placeholder="https://github.com/your-username" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">LinkedIn Profile Link</label>
              <input {...register("socialLinks.linkedin")} type="url" placeholder="https://linkedin.com/in/your-profile" className="mt-1 block w-full p-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:border-indigo-500" />
            </div>
          </div>
        </div>

        <hr />

        {/* 💻 4. TECHNICAL SKILLS */}
        <div>
          <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2"><span>🚀</span> Technical Skills</h3>
          <p className="text-xs text-gray-500 mb-3">Select the languages, frameworks, and tools you have experience with.</p>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 rounded-xl bg-slate-50/50">
            {AVAILABLE_TECH_SKILLS.map((skill) => {
              const isSelected = selectedTechSkills.includes(skill);
              return (
                <button
                  key={skill} type="button" onClick={() => handleTechSkillToggle(skill)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                    isSelected ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" : "bg-white text-gray-600 border-gray-300 hover:border-indigo-400"
                  }`}
                >
                  {skill} {isSelected && " ✓"}
                </button>
              );
            })}
          </div>
        </div>

        <hr />

        {/* 🎓 5. HIGHER EDUCATION */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2"><span>🎓</span> Higher Education</h3>
            <button type="button" onClick={() => appendEdu({ degreeName: "", university: "", startDate: "", endDate: "" })} className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition">+</button>
          </div>
          <div className="space-y-4">
            {eduFields.map((field, index) => (
              <div key={field.id} className="p-4 border border-gray-200 rounded-2xl bg-slate-50/50 relative group">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input {...register(`education.${index}.degreeName` as const)} placeholder="Degree Name" type="text" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`education.${index}.university` as const)} placeholder="University" type="text" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`education.${index}.startDate` as const)} type="date" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`education.${index}.endDate` as const)} type="date" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                </div>
                {eduFields.length > 1 && <button type="button" onClick={() => removeEdu(index)} className="text-xs text-red-500 mt-2 block hover:underline">Remove</button>}
              </div>
            ))}
          </div>
        </div>

        <hr />

        {/* 🏫 6. ADVANCED LEVEL */}
        <div>
          <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2"><span>🏫</span> Advanced Level (A/L)</h3>
          <div className="p-4 border border-gray-200 rounded-2xl bg-slate-50/50 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input {...register("advancedLevel.year")} type="text" placeholder="Exam Year (e.g. 2019)" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
              <input {...register("advancedLevel.school")} type="text" placeholder="School Name" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="flex gap-2 bg-white p-2 border border-gray-200 rounded-xl">
                  <input {...register(`advancedLevel.subjects.${idx}.subjectName` as const)} type="text" placeholder="Subject" className="w-full text-xs outline-none" />
                  <select {...register(`advancedLevel.subjects.${idx}.result` as const)} className="text-xs font-bold text-indigo-600 outline-none">
                    <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="S">S</option><option value="F">F</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>

        <hr />

        {/* 💼 7. WORK EXPERIENCE */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2"><span>💼</span> Work Experience</h3>
            <button type="button" onClick={() => appendWork({ companyName: "", designation: "", startDate: "", endDate: "" })} className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition">+</button>
          </div>
          <div className="space-y-4">
            {workFields.map((field, index) => (
              <div key={field.id} className="p-4 border border-gray-200 rounded-2xl bg-slate-50/50 relative group">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input {...register(`workExperience.${index}.companyName` as const)} placeholder="Company Name" type="text" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`workExperience.${index}.designation` as const)} placeholder="Designation" type="text" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`workExperience.${index}.startDate` as const)} type="date" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                  <input {...register(`workExperience.${index}.endDate` as const)} type="date" className="p-2.5 border border-gray-300 rounded-xl text-sm bg-white" />
                </div>
                {workFields.length > 1 && <button type="button" onClick={() => removeWork(index)} className="text-xs text-red-500 mt-2 block hover:underline">Remove</button>}
              </div>
            ))}
          </div>
        </div>

        <hr />

        {/* ✨ 8. SOFT SKILLS */}
        <div>
          <h3 className="text-lg font-bold text-indigo-900 mb-2 flex items-center gap-2"><span>✨</span> Soft Skills</h3>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_SOFT_SKILLS.map((skill) => {
              const isSelected = selectedSoftSkills.includes(skill);
              return (
                <button
                  key={skill} type="button" onClick={() => handleSoftSkillToggle(skill)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                    isSelected ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-gray-600 border-gray-300"
                  }`}
                >
                  {skill} {isSelected && " ✓"}
                </button>
              );
            })}
          </div>
        </div>

        <hr />

        {/* 👥 9. NON-RELATED REFEREES */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-indigo-900 flex items-center gap-2"><span>👥</span> Non-Related Referees</h3>
            <button type="button" onClick={() => appendReferee({ name: "", designation: "", company: "", phone: "", email: "" })} className="px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition">+ Add Referee</button>
          </div>
          <div className="space-y-4">
            {refereeFields.map((field, index) => (
              <div key={field.id} className="p-5 border border-gray-200 rounded-2xl bg-slate-50/50 space-y-3 relative group">
                <div className="text-xs font-bold text-indigo-600">Referee #{index + 1}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <input {...register(`referees.${index}.name` as const)} placeholder="Full Name" type="text" className="p-2.5 bg-white border border-gray-300 rounded-xl text-sm outline-none" />
                  <input {...register(`referees.${index}.designation` as const)} placeholder="Designation" type="text" className="p-2.5 bg-white border border-gray-300 rounded-xl text-sm outline-none" />
                  <input {...register(`referees.${index}.company` as const)} placeholder="Company" type="text" className="p-2.5 bg-white border border-gray-300 rounded-xl text-sm outline-none" />
                  <input {...register(`referees.${index}.phone` as const)} placeholder="Phone Number" type="text" className="p-2.5 bg-white border border-gray-300 rounded-xl text-sm outline-none" />
                  <input {...register(`referees.${index}.email` as const)} placeholder="Email Address" type="email" className="p-2.5 bg-white border border-gray-300 rounded-xl text-sm outline-none sm:col-span-2 md:col-span-1" />
                </div>
                {refereeFields.length > 2 && (
                  <button type="button" onClick={() => removeReferee(index)} className="text-xs text-red-500 hover:underline pt-1 block">Remove Referee</button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 💾 ACTIONS BAR */}
        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button type="submit" disabled={loading} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-semibold rounded-xl shadow-lg transition duration-150 text-sm">
            {loading ? "Saving Changes..." : "Save & Update Profile"}
          </button>
        </div>

      </form>
    </div>
  );
}