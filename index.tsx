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

// Handle potential environment variable issues in browser
const API_KEY = (typeof process !== 'undefined' && process.env?.API_KEY) || '';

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
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `
      User wants a resume. Description: "${userInput}"
      Even if it's a small local job, identify the most prestigious and professional English job title.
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
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `
      You are a World-Class Executive Resume Writer. Transform this into a high-impact, professional ${type} for a "${role}" position.
      Input: "${text}"
      Requirements: Use action verbs, professional terminology. Return ONLY the polished text.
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
    <div ref={ref} id="resume-document" className="bg-white p-[0.6in] resume-paper text-slate-900 min-h-[11in] w-full print:p-0 print:shadow-none print:m-0 border-t-[12px] border-indigo-900 overflow-hidden relative">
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
        <div className="col-span-8 space-y-10">
          {data.summary && (
            <section>
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-4 font-sans">Professional Overview</h2>
              <p className="text-[14px] leading-[1.6] text-slate-800 font-medium font-serif italic border-l-4 border-indigo-50 pl-4 py-1">
                {data.summary}
              </p>
            </section>
          )}

          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">Career Experience</h2>
            <div className="space-y-10">
              {data.experience.map((exp) => (
                <div key={exp.id}>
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
                    {exp.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-4 space-y-10">
          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">Expertise</h2>
            <div className="flex flex-col gap-2.5">
              {data.skills.map((skill) => (
                <div key={skill} className="flex items-center gap-3">
                  <div className="w-1 h-1 bg-indigo-600 rounded-full" />
                  <span className="text-[12px] font-bold font-sans text-slate-800 tracking-tight leading-none">{skill}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 font-sans">Academic Background</h2>
            <div className="space-y-6">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <p className="font-black text-slate-900 text-[12px] leading-tight mb-1 uppercase tracking-tight">{edu.degree}</p>
                  <p className="text-[12px] text-indigo-700 font-bold italic mb-1">{edu.school}</p>
                  <p className="text-[10px] font-black text-slate-300 font-sans tracking-widest">{edu.gradDate}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-slate-50 p-4 rounded-xl border border-slate-100">
             <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 mb-3 font-sans">Verification</h2>
            <p className="text-[10px] font-bold text-slate-500 italic leading-snug">References available upon request.</p>
          </section>
        </div>
      </div>

      <div className="mt-20 pt-10 border-t border-slate-50 flex justify-between items-center opacity-30">
        <span className="text-[8px] font-black uppercase tracking-[0.5em] text-slate-400 font-sans">EliteForge AI Document</span>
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

  const handlePrint = () => window.print();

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
              <p className="text-slate-500 text-xl font-medium tracking-tight">Bataiye humein, hum ise best resume mein badal denge.</p>
            </div>
            <div className="space-y-6">
              <div className="relative bg-white rounded-3xl border border-slate-100 p-2 shadow-sm">
                <textarea
                  placeholder="e.g. 'Security guard ki naukri' ya 'Shop assistant' ya 'Data entry job'..."
                  className="w-full px-8 py-8 rounded-2xl border-none focus:ring-0 outline-none text-2xl font-bold min-h-[180px] text-slate-800 placeholder-slate-200"
                  value={data.userIntent}
                  onChange={(e) => setData({ ...data, userIntent: e.target.value })}
                />
                <div className="flex justify-end p-4">
                  <button 
                    onClick={handleRoleAnalysis}
                    disabled={!data.userIntent || isAnalyzing}
                    className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-slate-900 transition-all shadow-xl disabled:opacity-50 flex items-center gap-3"
                  >
                    {isAnalyzing ? <Loader2 className="animate-spin" size={24} /> : <Zap size={24} />} 
                    {isAnalyzing ? 'Processing...' : 'Start Forging'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-indigo-400 tracking-[0.3em] mb-2 uppercase">Role Selected</p>
                <p className="text-3xl font-black tracking-tight">{data.targetRole}</p>
              </div>
              <button onClick={() => setStep(0)} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center transition-all hover:scale-110"><ChevronLeft size={24} /></button>
            </div>
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { label: 'Full Name', field: 'fullName', placeholder: 'Your Name' },
                  { label: 'Phone', field: 'phone', placeholder: '+91 XXXXX XXXXX' },
                  { label: 'Email', field: 'email', placeholder: 'email@example.com' },
                  { label: 'City', field: 'location', placeholder: 'City, State' }
                ].map(item => (
                  <div key={item.field} className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</label>
                    <input className="w-full p-5 bg-white rounded-2xl border border-slate-100 font-bold text-slate-700" value={(data.personalInfo as any)[item.field]} onChange={(e) => updatePersonalInfo(item.field, e.target.value)} placeholder={item.placeholder} />
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Summary</label>
                  <button onClick={() => handleMagicPolish('summary')} disabled={!data.summary || isPolishing === 'summary'} className="text-[10px] flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-full font-black">
                    <Sparkles size={14} /> {isPolishing === 'summary' ? 'Writing...' : 'God Mode Polish'}
                  </button>
                </div>
                <textarea className="w-full p-8 bg-white rounded-3xl border border-slate-100 outline-none min-h-[160px] text-slate-700 font-medium leading-relaxed" value={data.summary} onChange={(e) => setData({ ...data, summary: e.target.value })} />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="flex justify-between items-end">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Work History</h2>
              <button onClick={() => setData({ ...data, experience: [...data.experience, { id: Date.now().toString(), company: '', position: '', location: '', startDate: '', endDate: '', description: '' }] })} className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-xl"><Plus size={32} /></button>
            </div>
            {data.experience.map((exp) => (
              <div key={exp.id} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 space-y-8 relative">
                <button onClick={() => setData({ ...data, experience: data.experience.filter(e => e.id !== exp.id) })} className="absolute top-8 right-8 text-slate-200 hover:text-red-500"><Trash2 size={24} /></button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Business</label>
                    <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.company} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, company: e.target.value} : x)})} />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Job Title</label>
                    <input className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.position} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, position: e.target.value} : x)})} />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Time Period</label>
                    <div className="flex gap-4">
                      <input placeholder="From" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.startDate} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, startDate: e.target.value} : x)})} />
                      <input placeholder="To / Present" className="w-1/2 p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={exp.endDate} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, endDate: e.target.value} : x)})} />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">What did you do there?</label>
                    <button onClick={() => handleMagicPolish('experience', exp.id)} disabled={!exp.description || isPolishing === exp.id} className="text-[10px] font-black text-indigo-600 flex items-center gap-2">
                      <Sparkles size={14} /> {isPolishing === exp.id ? 'Thinking...' : 'God Mode Polish'}
                    </button>
                  </div>
                  <textarea className="w-full p-6 bg-slate-50 rounded-3xl border-none min-h-[140px] text-slate-700 font-medium" value={exp.description} onChange={(e) => setData({...data, experience: data.experience.map(x => x.id === exp.id ? {...x, description: e.target.value} : x)})} />
                </div>
              </div>
            ))}
          </div>
        );
      case 3:
        return (
          <div className="space-y-10 py-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Education</h2>
            {data.education.map((edu) => (
              <div key={edu.id} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                <input placeholder="School / University" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.school} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, school: e.target.value} : x)})} />
                <input placeholder="Degree / Class" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.degree} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, degree: e.target.value} : x)})} />
                <input placeholder="Year" className="w-full p-5 bg-slate-50 rounded-2xl border-none font-bold text-slate-800" value={edu.gradDate} onChange={(e) => setData({...data, education: data.education.map(x => x.id === edu.id ? {...x, gradDate: e.target.value} : x)})} />
              </div>
            ))}
          </div>
        );
      case 4:
        return (
          <div className="space-y-10 py-4">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Skills</h2>
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-xl">
              <input id="skill-input" placeholder="Type a skill and press Enter..." className="w-full px-8 py-6 bg-slate-50 rounded-[1.5rem] border-none outline-none font-bold" onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value.trim();
                  if (val && !data.skills.includes(val)) {
                    setData({ ...data, skills: [...data.skills, val] });
                    (e.target as HTMLInputElement).value = '';
                  }
                }
              }} />
              <div className="flex flex-wrap gap-4 mt-10">
                {data.skills.map(skill => (
                  <div key={skill} className="px-8 py-4 bg-indigo-50 text-indigo-700 rounded-2xl text-[13px] font-black uppercase flex items-center gap-4">
                    {skill}
                    <button onClick={() => setData({ ...data, skills: data.skills.filter(s => s !== skill) })}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white/90 backdrop-blur-xl border-b border-slate-100 px-10 py-6 sticky top-0 z-[100] print:hidden">
        <div className="max-w-[1800px] mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter">ELITE<span className="text-indigo-600">FORGE</span></h1>
          <button onClick={() => setShowPreviewMobile(!showPreviewMobile)} className="md:hidden p-4 bg-slate-900 text-white rounded-2xl font-black">
            {showPreviewMobile ? 'EDITOR' : 'PREVIEW'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1800px] mx-auto w-full flex overflow-hidden">
        <div className={`flex-1 overflow-y-auto px-10 py-16 ${showPreviewMobile ? 'hidden md:block' : 'block'}`}>
          <div className="max-w-3xl mx-auto">
            {step > 0 && (
              <div className="flex justify-between mb-16 gap-3 p-1.5 rounded-[2rem] bg-white border border-slate-100 shadow-sm">
                {['Identity', 'History', 'Learning', 'Mastery'].map((s, i) => (
                  <button key={s} onClick={() => setStep(i + 1)} className={`flex-1 text-[10px] font-black uppercase tracking-widest py-5 rounded-[1.5rem] transition-all ${step === i + 1 ? 'bg-indigo-900 text-white' : 'text-slate-300'}`}>{s}</button>
                ))}
              </div>
            )}
            <div className="min-h-[500px]">{renderForm()}</div>
            <div className="mt-24 flex justify-between items-center border-t border-slate-100 pt-12">
              <button onClick={() => setStep(s => Math.max(0, s - 1))} className={`px-10 py-5 rounded-2xl font-black text-slate-400 ${step === 0 && 'invisible'}`}>Reverse</button>
              {step < 4 ? (
                <button onClick={() => setStep(s => s + 1)} disabled={step === 0 && !data.targetRole} className="px-16 py-6 bg-slate-900 text-white rounded-[1.5rem] font-black hover:bg-indigo-600 disabled:opacity-20">Continue</button>
              ) : (
                <button onClick={handlePrint} className="px-16 py-6 bg-indigo-600 text-white rounded-[1.5rem] font-black shadow-2xl"><Printer size={24} className="inline mr-2" /> Forge Final PDF</button>
              )}
            </div>
          </div>
        </div>

        <div className={`flex-1 bg-slate-200/30 overflow-y-auto px-16 py-20 ${showPreviewMobile ? 'block' : 'hidden md:block'}`}>
          <div className="max-w-[900px] mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden print:shadow-none print:m-0">
               <div className="bg-slate-900 px-8 py-4 text-white text-[9px] font-black uppercase tracking-[0.4em] print:hidden">Document Preview</div>
               <ResumePreview data={data} />
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { size: A4; margin: 0; }
          body * { visibility: hidden; }
          #resume-document, #resume-document * { visibility: visible; }
          #resume-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 210mm !important;
            min-height: 297mm !important;
            padding: 15mm !important;
            margin: 0 !important;
            border-top: 12px solid #312e81 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            box-shadow: none !important;
          }
          header, main > div:first-child, .print-hidden, button { display: none !important; }
        }
      `}} />
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<App />);
}