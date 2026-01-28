
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Briefcase, 
  GraduationCap, 
  User, 
  Award, 
  FileText, 
  Sparkles, 
  Printer, 
  ChevronRight, 
  ChevronLeft,
  Plus,
  Trash2,
  CheckCircle2,
  Eye,
  Languages,
  Wand2,
  Loader2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Zap,
  Star,
  ExternalLink
} from 'lucide-react';

// --- Types ---
interface WorkExperience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  gradDate: string;
}

interface ResumeData {
  targetRole: string;
  userIntent: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    linkedin?: string;
  };
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  skills: string[];
}

// --- Constants ---
const INITIAL_DATA: ResumeData = {
  targetRole: '',
  userIntent: '',
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
  },
  summary: '',
  experience: [{
    id: '1',
    company: '',
    position: '',
    location: '',
    startDate: '',
    endDate: '',
    description: ''
  }],
  education: [{
    id: '1',
    school: '',
    degree: '',
    field: '',
    gradDate: ''
  }],
  skills: []
};

// --- AI Services ---
const analyzeUserRole = async (userInput: string) => {
  if (!userInput) return null;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const prompt = `
      User wants a resume. Description: "${userInput}"
      Even if it's a small local job (delivery, helper, driver, mistri), identify the most prestigious and professional English job title.
      Provide a 1-sentence elite executive summary and 5 key professional skills.
      
      Respond ONLY in JSON format:
      {
        "professionalTitle": "string",
        "suggestedSummary": "string",
        "suggestedSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Role analysis failed:", error);
    return null;
  }
};

const polishText = async (text: string, role: string, type: 'summary' | 'experience' | 'skills') => {
  if (!text) return text;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const prompt = `
      You are a World-Class Executive Resume Writer. Transform this input into a high-impact, professional ${type} for a "${role}" position.
      Input: "${text}" (might be in Hindi, Hinglish, or simple English)
      
      Requirements:
      - Use action verbs (Managed, Spearheaded, Orchestrated, Delivered).
      - Make small tasks sound professional (e.g., 'Helping at shop' -> 'Inventory & Customer Engagement Specialist').
      - Return ONLY the polished text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text?.trim() || text;
  } catch (error) {
    console.error("AI Polishing failed:", error);
    return text;
  }
};

// --- God Level Resume Preview Component ---

const ResumePreview = React.forwardRef(({ data }: { data: ResumeData }, ref: any) => {
  return (
    <div ref={ref} id="resume-document" className="bg-white p-[0.6in] resume-paper text-slate-900 min-h-[11in] w-full print:p-0 print:shadow-none print:m-0 border-t-[12px] border-indigo-900">
      {/* Header Area */}
      <div className="flex flex-col mb-10 border-b-2 border-slate-100 pb-8">
        <h1 className="text-5xl font-black uppercase tracking-tighter text-slate-900 mb-2 leading-none">
          {data.personalInfo.fullName || 'FULL NAME'}
        </h1>
        <div className="flex justify-between items-center">
          <p className="text-xl font-bold text-indigo-700 tracking-widest uppercase">
            {data.targetRole || 'Professional Candidate'}
          </p>
          <div className="flex gap-4 text-[10px] font-black uppercase tracking-[0.1em] text-slate-400 font-sans">
            {data.personalInfo.location && <span className="flex items-center gap-1"><MapPin size={10} /> {data.personalInfo.location}</span>}
            {data.personalInfo.phone && <span className="flex items-center gap-1"><Phone size={10} /> {data.personalInfo.phone}</span>}
            {data.personalInfo.email && <span className="flex items-center gap-1 underline"><Mail size={10} /> {data.personalInfo.email}</span>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-10">
        {/* Main Column (LHS) */}
        <div className="col-span-8 space-y-10">
          {/* Summary */}
          {data.summary && (
            <section>
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-4 font-sans">
                Professional Overview
              </h2>
              <p className="text-[14px] leading-[1.6] text-slate-800 font-medium font-serif italic border-l-4 border-indigo-50 pl-4 py-1">
                {data.summary}
              </p>
            </section>
          )}

          {/* Work Experience */}
          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">
              Career Experience
            </h2>
            <div className="space-y-10">
              {data.experience.map((exp) => (
                <div key={exp.id} className="group">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-bold text-[17px] text-slate-900 leading-none">{exp.position || 'Position Title'}</h3>
                    <span className="text-[10px] font-black text-slate-400 font-sans tracking-widest uppercase bg-slate-50 px-2 py-1 rounded">
                      {exp.startDate} — {exp.endDate || 'Present'}
                    </span>
                  </div>
                  <div className="mb-4">
                    <span className="font-bold text-indigo-800 text-sm tracking-wide uppercase font-sans">{exp.company || 'Organization'}</span>
                    <span className="text-[11px] text-slate-400 font-sans italic ml-2">— {exp.location}</span>
                  </div>
                  <p className="text-[13px] leading-[1.7] text-slate-700 font-sans whitespace-pre-line">
                    {exp.description || 'Highlight your key contributions, achievements, and responsibilities...'}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar (RHS) */}
        <div className="col-span-4 space-y-10">
          {/* Expertise */}
          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">
              Expertise
            </h2>
            <div className="flex flex-col gap-2.5">
              {data.skills.map((skill) => (
                <div key={skill} className="flex items-center gap-3">
                  <div className="w-1 h-1 bg-indigo-600 rounded-full" />
                  <span className="text-[12px] font-bold font-sans text-slate-800 tracking-tight leading-none">{skill}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Education */}
          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">
              Academic Background
            </h2>
            <div className="space-y-6">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <p className="font-black text-slate-900 text-[12px] leading-tight mb-1 uppercase tracking-tight">{edu.degree}</p>
                  <p className="text-[12px] text-indigo-700 font-bold italic mb-1">{edu.school}</p>
                  {edu.field && <p className="text-[11px] text-slate-500 font-medium mb-1">{edu.field}</p>}
                  <p className="text-[10px] font-black text-slate-300 font-sans tracking-widest">{edu.gradDate}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Verification */}
          <section className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-3 font-sans">
              Verification
            </h2>
            <p className="text-[10px] font-bold text-slate-500 italic leading-snug">References and certifications available for validation upon request.</p>
          </section>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="mt-20 pt-10 border-t border-slate-50 flex justify-between items-center opacity-30">
        <span className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-400 font-sans">EliteForge Executive Standard</span>
        <div className="w-4 h-4 bg-slate-200 rounded-sm" />
      </div>
    </div>
  );
});

const App = () => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ResumeData>(INITIAL_DATA);
  const [isPolishing, setIsPolishing] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Explicitly print the document. 
    // The CSS @media print block is optimized to hide everything except #resume-document.
    window.print();
  };

  const handleRoleAnalysis = async () => {
    if (!data.userIntent) return;
    setIsAnalyzing(true);
    const result = await analyzeUserRole(data.userIntent);
    if (result) {
      setData(prev => ({
        ...prev,
        targetRole: result.professionalTitle,
        summary: result.suggestedSummary,
        skills: result.suggestedSkills
      }));
      setStep(1);
    }
    setIsAnalyzing(false);
  };

  const updatePersonalInfo = (field: string, value: string) => {
    setData(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [field]: value } }));
  };

  const handleMagicPolish = async (type: 'summary' | 'experience', id?: string) => {
    const key = id || 'summary';
    setIsPolishing(key);
    let originalText = type === 'summary' ? data.summary : data.experience.find(e => e.id === id)?.description || '';
    const polished = await polishText(originalText, data.targetRole, type);
    if (type === 'summary') setData(prev => ({ ...prev, summary: polished }));
    else if (id) {
      setData(prev => ({ ...prev, experience: prev.experience.map(exp => exp.id === id ? { ...exp, description: polished } : exp) }));
    }
    setIsPolishing(null);
  };

  const renderForm = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="space-y-3">
              <h2 className="text-6xl font-black text-slate-900 tracking-tighter leading-[0.9]">Dream Job?</h2>
              <p className="text-slate-500 text-xl font-medium tracking-tight">Tell us in your own language. We'll forge a God-level resume.</p>
            </div>
            <div className="space-y-6">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-3xl blur opacity-15 group-focus-within:opacity-40 transition duration-1000 animate-pulse"></div>
                <div className="relative bg-white rounded-3xl border border-slate-100 p-2 shadow-sm">
                  <textarea
                    placeholder="e.g. 'Dukan pe helper ki job' or 'Security guard' or 'HDFC bank delivery'..."
                    className="w-full px-8 py-8 rounded-2xl border-none focus:ring-0 outline-none text-2xl font-bold min-h-[180px] text-slate-800 placeholder-slate-200"
                    value={data.userIntent}
                    onChange={(e) => setData({ ...data, userIntent: e.target.value })}
                  />
                  <div className="flex justify-end p-4">
                    <button 
                      onClick={handleRoleAnalysis}
                      disabled={!data.userIntent || isAnalyzing}
                      className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-slate-900 transition-all shadow-xl disabled:opacity-50 flex items-center gap-3 uppercase tracking-widest"
                    >
                      {isAnalyzing ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} className="fill-current" />} 
                      {isAnalyzing ? 'Forging...' : 'Start Forging'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {['Inventory Management', 'Logistics Operations', 'Customer Service', 'Security Executive'].map(role => (
                <button 
                  key={role}
                  onClick={() => setData({...data, userIntent: role, targetRole: role})}
                  className="p-4 text-[10px] font-black uppercase tracking-widest border border-slate-100 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition-all text-slate-400 bg-white shadow-sm"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] flex items-center justify-between shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 rounded-full -mr-10 -mt-10 blur-3xl" />
              <div className="relative z-10">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">FORGING TARGET</p>
                <p className="text-3xl font-black tracking-tight">{data.targetRole}</p>
              </div>
              <button onClick={() => setStep(0)} className="relative z-10 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-90"><ChevronLeft size={24} /></button>
            </div>
            
            <div className="space-y-8">
              <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3 uppercase tracking-tighter"><User className="text-indigo-600" size={28} /> Personal Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { label: 'Full Official Name', field: 'fullName', icon: <User size={14} />, placeholder: 'Your Name' },
                  { label: 'Primary Phone', field: 'phone', icon: <Phone size={14} />, placeholder: '+91 XXXXX XXXXX' },
                  { label: 'Email Address', field: 'email', icon: <Mail size={14} />, placeholder: 'email@example.com' },
                  { label: 'Current City', field: 'location', icon: <MapPin size={14} />, placeholder: 'City, State' }
                ].map(item => (
                  <div key={item.field} className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      {item.icon} {item.label}
                    </label>
                    <input 
                      placeholder={item.placeholder}
                      className="w-full p-5 bg-white rounded-2xl border border-slate-100 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50 outline-none font-bold text-slate-700 transition-all shadow-sm" 
                      value={(data.personalInfo as any)[item.field]}
                      onChange={(e) => updatePersonalInfo(item.field, e.target.value)}
                    />
                  </div>
                ))}
              </div>
              
              <div className="space-y-4 pt-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Executive Summary</label>
                  <button 
                    onClick={() => handleMagicPolish('summary')}
                    disabled={!data.summary || isPolishing === 'summary'}
                    className="text-[10px] flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-full hover:bg-indigo-700 font-black transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
                  >
                    <Sparkles size={14} /> {isPolishing === 'summary' ? 'Forging...' : 'God Mode Polish'}
                  </button>
                </div>
                <textarea 
                  className="w-full p-8 bg-white rounded-3xl border border-slate-100 outline-none min-h-[160px] text-slate-700 font-medium leading-relaxed shadow-sm focus:border-indigo-600 transition-all"
                  placeholder="Tell us your strengths... (Hint: Use God Mode to make it elite)"
                  value={data.summary}
                  onChange={(e) => setData({ ...data, summary: e.target.value })}
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="flex justify-between items-end">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Work History</h2>
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Experience Builds Authority</p>
              </div>
              <button 
                onClick={() => setData({ ...data, experience: [...data.experience, { id: Date.now().toString(), company: '', position: '', location: '', startDate: '', endDate: '', description: '' }] })}
                className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100 hover:rotate-90"
              >
                <Plus size={32} />
              </button>
            </div>
            {data.experience.map((exp) => (
              <div key={exp.id} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 space-y-8 relative group shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all duration-500">
                <button 
                  onClick={() => setData({ ...data, experience: data.experience.filter(e => e.id !== exp.id) })}
                  className="absolute top-8 right-8 text-slate-200 hover:text-red-500 transition-all"
                >
                  <Trash2 size={24} />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Organization / Business</label>
                    <input placeholder="e.g. Swiggy, Retail Shop, Office" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.company} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, company: e.target.value} : x)})} />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Job Title</label>
                    <input placeholder="e.g. Delivery Executive" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.position} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, position: e.target.value} : x)})} />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time Period</label>
                    <div className="flex gap-4">
                      <input placeholder="From" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.startDate} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, startDate: e.target.value} : x)})} />
                      <input placeholder="To / Present" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.endDate} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, endDate: e.target.value} : x)})} />
                    </div>
                  </div>
                   <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">City</label>
                    <input placeholder="e.g. Mumbai, Delhi" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.location} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, location: e.target.value} : x)})} />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Impact & Contributions</label>
                    <button 
                      onClick={() => handleMagicPolish('experience', exp.id)}
                      disabled={!exp.description || isPolishing === exp.id}
                      className="text-[10px] font-black text-indigo-600 flex items-center gap-2 hover:bg-indigo-50 px-4 py-2 rounded-full transition-all disabled:opacity-30"
                    >
                      <Sparkles size={14} /> {isPolishing === exp.id ? 'Optimizing...' : 'God Mode Rewrite'}
                    </button>
                  </div>
                  <textarea 
                    className="w-full p-6 bg-slate-50 rounded-3xl border-none min-h-[140px] text-slate-700 font-medium leading-relaxed focus:ring-2 focus:ring-indigo-100 transition-all"
                    placeholder="Describe what you did... (e.g. 'Customer delivery handle ki', 'Dukan manage ki')"
                    value={exp.description}
                    onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, description: e.target.value} : x)})}
                  />
                </div>
              </div>
            ))}
          </div>
        );
      case 3:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
             <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Academic Journey</h2>
                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">Foundation of Mastery</p>
                </div>
                <button 
                  onClick={() => setData({ ...data, education: [...data.education, { id: Date.now().toString(), school: '', degree: '', field: '', gradDate: '' }] })}
                  className="w-14 h-14 bg-slate-100 text-slate-900 rounded-2xl flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                >
                  <Plus size={32} />
                </button>
            </div>
            {data.education.map((edu) => (
              <div key={edu.id} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 relative hover:border-indigo-100 transition-all duration-300">
                 <button 
                  onClick={() => setData({ ...data, education: data.education.filter(e => e.id !== edu.id) })}
                  className="absolute top-8 right-8 text-slate-200 hover:text-red-500"
                >
                  <Trash2 size={24} />
                </button>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">School / University</label>
                  <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.school} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, school: e.target.value} : x)})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Degree / Class</label>
                  <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.degree} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, degree: e.target.value} : x)})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Specialization (Optional)</label>
                  <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.field} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, field: e.target.value} : x)})} />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Year of Passing</label>
                  <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.gradDate} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, gradDate: e.target.value} : x)})} />
                </div>
              </div>
            ))}
          </div>
        );
      case 4:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Skills & Mastery</h2>
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />
              <div className="relative z-10 flex gap-4 mb-10">
                <input 
                  id="skill-input"
                  type="text"
                  placeholder="Add a skill (e.g. Hindi Typing, Driving, Sales...)"
                  className="flex-1 px-8 py-6 bg-slate-50 rounded-[1.5rem] border-none outline-none focus:ring-4 focus:ring-indigo-100 text-xl font-bold text-slate-800 placeholder-slate-300"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = (e.target as HTMLInputElement).value.trim();
                      if (val && !data.skills.includes(val)) {
                        setData({ ...data, skills: [...data.skills, val] });
                        (e.target as HTMLInputElement).value = '';
                      }
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    const input = document.getElementById('skill-input') as HTMLInputElement;
                    const val = input.value.trim();
                    if (val && !data.skills.includes(val)) {
                      setData({ ...data, skills: [...data.skills, val] });
                      input.value = '';
                    }
                  }}
                  className="px-12 bg-slate-900 text-white rounded-[1.5rem] font-black tracking-[0.2em] uppercase text-xs hover:bg-indigo-600 transition-all shadow-xl active:scale-95"
                >
                  Inject
                </button>
              </div>
              <div className="flex flex-wrap gap-4">
                {data.skills.map(skill => (
                  <div key={skill} className="px-8 py-4 bg-indigo-50 text-indigo-700 rounded-2xl text-[13px] font-black uppercase tracking-wider flex items-center gap-4 border-2 border-indigo-100 group hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all cursor-default">
                    {skill}
                    <button onClick={() => setData({ ...data, skills: data.skills.filter(s => s !== skill) })} className="text-indigo-300 group-hover:text-indigo-100 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-indigo-900 selection:text-white">
      {/* Header UI */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-slate-100 px-10 py-6 sticky top-0 z-[100] print:hidden">
        <div className="max-w-[1800px] mx-auto flex justify-between items-center">
          <div className="flex items-center gap-5 group cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-14 h-14 bg-indigo-900 rounded-[1.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-100 transform -rotate-6 group-hover:rotate-0 transition-all duration-500">
              <Star size={32} className="fill-current text-indigo-400" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none">ELITE<span className="text-indigo-600">FORGE</span></h1>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] mt-1">God Level Engine</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowPreviewMobile(!showPreviewMobile)}
              className="md:hidden p-5 bg-slate-900 text-white rounded-2xl flex items-center gap-3 font-black text-xs uppercase tracking-widest shadow-xl"
            >
              <Eye size={20} /> {showPreviewMobile ? 'EDITOR' : 'LIVE PREVIEW'}
            </button>
            <div className="hidden lg:flex items-center gap-4 px-6 py-3 bg-green-50 rounded-full border border-green-100">
               <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
               <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">AI Core Synced</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1800px] mx-auto w-full flex overflow-hidden relative">
        {/* Editor Area */}
        <div className={`flex-1 overflow-y-auto px-10 py-16 transition-all duration-700 ease-out ${showPreviewMobile ? 'hidden md:block' : 'block'}`}>
          <div className="max-w-3xl mx-auto pb-32">
            {step > 0 && (
              <div className="flex justify-between mb-16 gap-3 p-1.5 rounded-[2rem] bg-white border border-slate-100 shadow-sm">
                {['Identity', 'History', 'Learning', 'Mastery'].map((s, i) => (
                  <button 
                    key={s} 
                    onClick={() => setStep(i + 1)} 
                    className={`flex-1 text-[10px] font-black uppercase tracking-widest py-5 rounded-[1.5rem] transition-all duration-500 ${step === i + 1 ? 'bg-indigo-900 text-white shadow-2xl' : 'text-slate-300 hover:text-slate-600 hover:bg-slate-50'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            
            <div className="min-h-[600px]">{renderForm()}</div>

            {/* Navigation Controls */}
            <div className="mt-24 flex justify-between items-center border-t border-slate-100 pt-12">
              <button
                onClick={() => setStep(s => Math.max(0, s - 1))}
                className={`flex items-center gap-4 px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all ${step === 0 ? 'invisible' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
              >
                <ChevronLeft size={20} /> Reverse
              </button>

              {step < 4 ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  disabled={step === 0 && !data.targetRole}
                  className="group flex items-center gap-6 px-16 py-6 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-sm hover:bg-indigo-600 transition-all shadow-2xl hover:scale-[1.02] disabled:opacity-20 active:scale-95"
                >
                  Advance Phase <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-5 px-16 py-6 bg-indigo-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest text-sm hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 hover:scale-[1.02] active:scale-95 animate-bounce-short"
                >
                  <Printer size={24} /> Forge Final PDF
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Real-time Preview Pane */}
        <div className={`flex-1 bg-slate-200/50 backdrop-blur-3xl overflow-y-auto px-16 py-20 shadow-inner transition-all duration-1000 ${showPreviewMobile ? 'block' : 'hidden md:block'}`}>
          <div className="max-w-[900px] mx-auto origin-top transition-transform duration-500">
            <div className="bg-white rounded-2xl shadow-[0_40px_100px_-15px_rgba(0,0,0,0.1)] overflow-hidden mb-12 print:shadow-none print:m-0 print:rounded-none">
               <div className="bg-slate-900 px-8 py-4 flex items-center justify-between text-white text-[9px] font-black uppercase tracking-[0.4em] print:hidden">
                  <div className="flex gap-3 items-center">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span>Executive Artifact Preview</span>
                  </div>
                  <div className="flex gap-4 opacity-40">
                    <Star size={12} />
                    <Star size={12} />
                    <Star size={12} />
                  </div>
               </div>
               <ResumePreview data={data} />
            </div>
          </div>
        </div>
      </main>

      {/* GOD-LEVEL PRINT OVERRIDES */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #root > div > header,
          #root > div > main > div:first-child,
          .print-hidden,
          button,
          [class*="shadow-"],
          [class*="bg-slate-200"] {
            display: none !important;
          }
          #root > div > main {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          #root > div > main > div:last-child {
            display: block !important;
            width: 100% !important;
            height: auto !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          #root > div > main > div:last-child > div {
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            transform: none !important;
            box-shadow: none !important;
          }
          #resume-document {
            width: 210mm !important;
            min-height: 297mm !important;
            padding: 15mm !important;
            margin: 0 auto !important;
            border-top-width: 12px !important;
            background: white !important;
            display: block !important;
            visibility: visible !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
        @keyframes bounce-short {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .animate-bounce-short {
          animation: bounce-short 2s infinite;
        }
      `}} />
    </div>
  );
};

// --- Execution ---
const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
