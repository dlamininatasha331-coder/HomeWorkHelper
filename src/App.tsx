import React, { useState, useEffect, FormEvent } from "react";
import { 
  BookOpen, 
  Globe, 
  RefreshCw, 
  Send, 
  Volume2, 
  Award, 
  HelpCircle, 
  GraduationCap, 
  Clock, 
  Sparkles, 
  ChevronRight, 
  Info,
  Layers,
  CheckCircle,
  HelpCircle as QuestionIcon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface KeyVocabulary {
  word: string;
  english: string;
  definition: string;
}

interface TutorResponse {
  explanation: string;
  translation: string;
  key_vocabulary: KeyVocabulary[];
  did_you_know: string;
}

interface ChatHistoryItem {
  id: string;
  question: string;
  subject: string;
  grade: string;
  language: string;
  response: TutorResponse;
  timestamp: string;
}

const SOUTH_AFRICAN_PRESETS = [
  {
    id: "p1",
    label: "🔌 Eskom & Load-shedding",
    text: "Can you explain how Eskom load-shedding works using a simple analogy of water flowing through pipes of different sizes?",
    subject: "Natural Sciences"
  },
  {
    id: "p2",
    label: "🪙 Ubuntu in Classrooms",
    text: "Explain the philosophy of Ubuntu and give a real-life example of how South African school learners can practice it today.",
    subject: "Life Orientation"
  },
  {
    id: "p3",
    label: "🛒 Rand/Cents Tuckshop Math",
    text: "If I go to the tuckshop with R150 and buy 3 boerewors rolls for R35 each, plus pay a taxi fare of R22, how much change do I have left?",
    subject: "Mathematics"
  },
  {
    id: "p4",
    label: "⛏️ Joburg Gold Rush",
    text: "What was the Witwatersrand Gold Rush and how did it change the geography and layout of Johannesburg?",
    subject: "History"
  },
  {
    id: "p5",
    label: "🌧️ Cape Town vs Durban Rain",
    text: "Why does Cape Town get its rain in the winter (Mediterranean climate) while Durban gets its rain in the summer?",
    subject: "Geography"
  }
];

export default function App() {
  const [subject, setSubject] = useState("Mathematics");
  const [grade, setGrade] = useState("Grade 9");
  const [language, setLanguage] = useState("Zulu (isiZulu)");
  const [translateEnglish, setTranslateEnglish] = useState(true);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [activeResponse, setActiveResponse] = useState<TutorResponse | null>(null);
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<"workspace" | "history">("workspace");

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("homework_helper_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
        if (parsed.length > 0) {
          setActiveResponse(parsed[0].response);
        }
      } catch (e) {
        console.error("Error loading history:", e);
      }
    }
  }, []);

  // Save history to localStorage
  const saveHistory = (newHistory: ChatHistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem("homework_helper_history", JSON.stringify(newHistory));
  };

  // Keep changing loading messages during fetch to increase interactivity
  useEffect(() => {
    if (!loading) return;
    const messages = [
      "Connecting to HomeworkHelper South African AI...",
      "Structuring steps using CAPS educational standards...",
      "Drafting localized examples for " + grade + "...",
      "Translating tutoring steps into " + language + "...",
      "Preparing dual-language English translation layout...",
      "Injecting South African analogies and vocabulary terms..."
    ];
    let currentIndex = 0;
    setLoadingMessage(messages[0]);
    
    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % messages.length;
      setLoadingMessage(messages[currentIndex]);
    }, 2800);

    return () => clearInterval(interval);
  }, [loading, language, grade]);

  const handlePresetClick = (presetText: string, presetSubject: string) => {
    setQuestion(presetText);
    setSubject(presetSubject);
  };

  const handleClearSession = () => {
    if (window.confirm("Are you sure you want to reset your tutoring session and clear your history?")) {
      saveHistory([]);
      setActiveResponse(null);
      setQuestion("");
    }
  };

  const handleAskTutor = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setActiveResponse(null);

    const isEnglish = language.toLowerCase().includes("english");
    const payload = {
      question: question.trim(),
      subject,
      grade,
      language,
      translateEnglish: isEnglish ? false : translateEnglish
    };

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Tutor service encountered an error.");
      }

      const data: TutorResponse = await res.json();
      setActiveResponse(data);

      // Save to chat history
      const newHistoryItem: ChatHistoryItem = {
        id: Date.now().toString(),
        question: question.trim(),
        subject,
        grade,
        language,
        response: data,
        timestamp: new Date().toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" })
      };

      saveHistory([newHistoryItem, ...history]);
    } catch (error) {
      console.error(error);
      alert("Oops! Our tutoring servers are overloaded right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item: ChatHistoryItem) => {
    setQuestion(item.question);
    setSubject(item.subject);
    setGrade(item.grade);
    setLanguage(item.language);
    setActiveResponse(item.response);
    setActiveTab("workspace");
  };

  // Simple Markdown Parser function to replace react-markdown without breaking styling
  const renderMarkdown = (text: string) => {
    if (!text) return { __html: "" };

    // Escaping safety
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Headings
    html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-blue-300 mt-4 mb-2">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold text-violet-300 mt-5 mb-3">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-black text-white mt-6 mb-4">$1</h1>');

    // Bold text **word**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold underline decoration-blue-500/30">$1</strong>');

    // Bullet items
    html = html.replace(/^\s*[-*]\s+(.*$)/gim, '<li class="ml-5 list-disc text-slate-200 my-1">$1</li>');

    // Wrap double-newlines in paragraphs
    const lines = html.split("\n");
    let result = "";
    let inList = false;

    for (let line of lines) {
      if (line.includes("<li")) {
        if (!inList) {
          result += '<ul class="my-3 space-y-1">';
          inList = true;
        }
        result += line;
      } else {
        if (inList) {
          result += '</ul>';
          inList = false;
        }
        if (line.startsWith("<h")) {
          result += line;
        } else if (line.trim()) {
          result += `<p class="my-2.5 leading-relaxed text-slate-200 text-sm md:text-base">${line}</p>`;
        }
      }
    }
    if (inList) {
      result += '</ul>';
    }

    return { __html: result };
  };

  const selectedLanguageIsEnglish = language.toLowerCase().includes("english");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row antialiased select-none">
      
      {/* Sidebar Controls - Frosted Glass panel */}
      <aside className="w-full md:w-80 shrink-0 bg-slate-900/60 backdrop-blur-2xl border-b md:border-b-0 md:border-r border-slate-800/80 p-6 flex flex-col gap-6 justify-between">
        <div className="space-y-6">
          
          {/* Main Title branding */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300">
                HomeworkHelper
              </h1>
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">CAPS AI Tutor</p>
            </div>
          </div>

          <hr className="border-slate-800/60" />

          {/* Configuration Form options */}
          <div className="space-y-4">
            
            {/* Subject Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-blue-400" /> Subject
              </label>
              <select 
                value={subject} 
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Mathematics">📐 Mathematics</option>
                <option value="Natural Sciences">🔬 Natural Sciences</option>
                <option value="Physical Sciences">🧪 Physical Sciences</option>
                <option value="History">📜 History</option>
                <option value="Geography">🌍 Geography</option>
                <option value="Life Orientation">🌱 Life Orientation</option>
              </select>
            </div>

            {/* Grade Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-indigo-400" /> Grade Level
              </label>
              <select 
                value={grade} 
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {Array.from({ length: 9 }, (_, i) => `Grade ${i + 4}`).map((g) => (
                  <option key={g} value={g === "Grade 12" ? "Grade 12 (Matric)" : g}>
                    {g === "Grade 12" ? "Grade 12 (Matric)" : g}
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-amber-400" /> Tutor Language
              </label>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="English">🇬🇧 English</option>
                <option value="Zulu (isiZulu)">🇿🇦 Zulu (isiZulu)</option>
                <option value="Xhosa (isiXhosa)">🇿🇦 Xhosa (isiXhosa)</option>
                <option value="Afrikaans">🇿🇦 Afrikaans</option>
                <option value="Sotho (Sesotho)">🇿🇦 Sotho (Sesotho)</option>
                <option value="Tswana (Setswana)">🇿🇦 Tswana (Setswana)</option>
                <option value="Pedi (Sepedi)">🇿🇦 Pedi (Sepedi)</option>
              </select>
            </div>

            {/* Translation Parallel Toggle */}
            {!selectedLanguageIsEnglish && (
              <div className="p-3.5 bg-slate-950/40 border border-slate-800/80 rounded-xl flex items-center justify-between gap-2 mt-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-200">Dual Translation</p>
                  <p className="text-[10px] text-slate-400">Add English explanation alongside</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTranslateEnglish(!translateEnglish)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    translateEnglish ? "bg-blue-600" : "bg-slate-800"
                  }`}
                  style={{ background: "none", boxShadow: "none", padding: 0 }}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      translateEnglish ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            )}

          </div>

          {/* Tab Selection */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800/60">
            <button
              onClick={() => setActiveTab("workspace")}
              className={`py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeTab === "workspace" 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
              style={{ background: "none", boxShadow: "none", padding: "6px" }}
            >
              Workspace
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "history" 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
              style={{ background: "none", boxShadow: "none", padding: "6px" }}
            >
              History <span className="bg-slate-800 text-[9px] px-1.5 py-0.5 rounded-full text-slate-300">{history.length}</span>
            </button>
          </div>

        </div>

        {/* Action button at the bottom */}
        <div className="space-y-3 pt-6 border-t border-slate-800/60 mt-6">
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            <Info className="h-3 w-3 text-slate-400 shrink-0" /> South African CAPS Aligned
          </div>
          <button
            onClick={handleClearSession}
            className="w-full border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/30 text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all"
            style={{ background: "none", boxShadow: "none" }}
          >
            <RefreshCw className="h-3 w-3" /> Reset Session
          </button>
        </div>

      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 overflow-y-auto">
        
        {/* Top Floating App Bar */}
        <header className="px-6 py-4 border-b border-slate-800/40 bg-slate-900/10 backdrop-blur flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Tutor Online</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
              🇿🇦 South Africa CAPS Std
            </span>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8">
          
          <AnimatePresence mode="wait">
            {activeTab === "workspace" ? (
              <motion.div
                key="workspace-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-8"
              >
                {/* Hero introduction */}
                <div className="space-y-3 text-center md:text-left">
                  <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-300 to-indigo-500">
                    Aweh! How can I help you study today?
                  </h2>
                  <p className="text-sm md:text-base text-slate-400 max-w-2xl leading-relaxed">
                    Choose your school subject, select any of the 11 official language levels, and type your homework question. Our AI tutor will break it down using local examples.
                  </p>
                </div>

                {/* Subject, Grade, Language badge overview */}
                <div className="flex flex-wrap gap-2.5 justify-center md:justify-start">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 border border-blue-500/20 text-blue-400">
                    📚 {subject}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                    🎒 {grade}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    🗣️ {language}
                  </span>
                  {!selectedLanguageIsEnglish && translateEnglish && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      🇺🇸 Parallel English
                    </span>
                  )}
                </div>

                {/* Preset Questions Slider */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Try a South African study prompt:
                  </h3>
                  <div className="flex gap-3 overflow-x-auto pb-2 snap-x scrollbar-none">
                    {SOUTH_AFRICAN_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePresetClick(preset.text, preset.subject)}
                        className="shrink-0 snap-start bg-slate-900/50 hover:bg-slate-900/90 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-300 hover:text-white text-left max-w-xs transition-all flex flex-col gap-1.5 hover:border-slate-700 cursor-pointer"
                        style={{ background: "none", boxShadow: "none" }}
                      >
                        <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">{preset.subject}</span>
                        <span className="line-clamp-2 leading-relaxed">{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Query Card */}
                <form onSubmit={handleAskTutor} className="bg-slate-900/30 backdrop-blur border border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-4 shadow-xl shadow-black/10">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <QuestionIcon className="h-4 w-4 text-blue-400" /> Enter Homework Question
                    </label>
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g. Can you explain how water and gravity create electricity at the Drakensberg Pumped Storage Scheme?"
                      className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base min-h-[100px] resize-y"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading || !question.trim()}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm py-3 px-6 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" /> Studying...
                        </>
                      ) : (
                        <>
                          Get Tutor Explanation <Send className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* Loading State Skeleton */}
                <AnimatePresence>
                  {loading && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-slate-900/20 border border-slate-800/40 rounded-2xl p-8 text-center space-y-4"
                    >
                      <div className="relative inline-flex">
                        <span className="absolute inline-flex h-12 w-12 rounded-full bg-blue-500/20 animate-ping"></span>
                        <div className="relative p-3 bg-slate-900 border border-slate-700/50 rounded-full">
                          <RefreshCw className="h-6 w-6 text-blue-400 animate-spin" />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-sm font-bold text-slate-200">Generating Your CAPS Explanation</p>
                        <p className="text-xs text-blue-400 tracking-wide animate-pulse">{loadingMessage}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Results Workspace */}
                <AnimatePresence>
                  {activeResponse && !loading && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      <hr className="border-slate-800/40" />

                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-emerald-500" /> Tutor Response
                        </h3>
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Active Session</span>
                      </div>

                      {/* Display explanation side-by-side or stacked depending on Translate settings */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                        
                        {/* Primary Language Box */}
                        <div className="bg-slate-900/40 border-l-4 border-blue-500 border-y border-r border-slate-800/60 rounded-r-2xl p-6 md:p-8 shadow-xl shadow-black/10">
                          <div className="flex items-center justify-between mb-4 border-b border-slate-800/60 pb-3">
                            <span className="text-xs font-black uppercase tracking-widest text-blue-400 flex items-center gap-1.5">
                              🗣️ Tutor Explanation in {language}
                            </span>
                            <span className="text-[10px] bg-blue-500/10 text-blue-400 font-bold px-2 py-0.5 rounded-full border border-blue-500/20">
                              CAPS Level
                            </span>
                          </div>
                          <div 
                            className="space-y-3 prose prose-invert max-w-none text-slate-200"
                            dangerouslySetInnerHTML={renderMarkdown(activeResponse.explanation)}
                          />
                        </div>

                        {/* Secondary English Translation Box */}
                        {!selectedLanguageIsEnglish && translateEnglish && (
                          <div className="bg-slate-900/15 border-l-4 border-slate-500 border-y border-r border-slate-850/40 rounded-r-2xl p-6 md:p-8 shadow-md">
                            <div className="flex items-center justify-between mb-4 border-b border-slate-800/40 pb-3">
                              <span className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                                🇺🇸 Parallel English Translation
                              </span>
                              <span className="text-[10px] bg-slate-800 text-slate-400 font-bold px-2 py-0.5 rounded-full border border-slate-700/40">
                                Translation
                              </span>
                            </div>
                            <div 
                              className="space-y-3 prose prose-invert max-w-none text-slate-300"
                              dangerouslySetInnerHTML={renderMarkdown(activeResponse.translation)}
                            />
                          </div>
                        )}

                      </div>

                      {/* Interactive academic vocabulary list */}
                      {activeResponse.key_vocabulary && activeResponse.key_vocabulary.length > 0 && (
                        <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-4">
                          <h4 className="text-xs font-black tracking-widest uppercase text-slate-400 flex items-center gap-1.5">
                            📚 Key Topic Vocabulary (Bilingual Support)
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {activeResponse.key_vocabulary.map((vocab, i) => (
                              <div key={i} className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl flex flex-col gap-1.5 hover:border-slate-800 transition-all">
                                <div className="flex items-center justify-between border-b border-slate-850 pb-1.5">
                                  <span className="text-sm font-black text-blue-300">{vocab.word}</span>
                                  <span className="text-xs text-slate-400 font-medium">→ {vocab.english}</span>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed">{vocab.definition}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Did You Know educational trivia block */}
                      {activeResponse.did_you_know && (
                        <div className="bg-gradient-to-r from-blue-950/20 to-indigo-950/20 border border-indigo-900/30 rounded-2xl p-5 md:p-6 flex items-start gap-4">
                          <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400 shrink-0">
                            <Sparkles className="h-5 w-5" />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-xs font-black tracking-wider uppercase text-indigo-400">Did You Know? (South African Trivia)</h4>
                            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">{activeResponse.did_you_know}</p>
                          </div>
                        </div>
                      )}

                    </motion.div>
                  )}
                </AnimatePresence>

              </motion.div>
            ) : (
              // Saved History Tab
              <motion.div
                key="history-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-slate-800/40 pb-4">
                  <div>
                    <h2 className="text-2xl font-black text-white">Your Homework History</h2>
                    <p className="text-xs text-slate-400 mt-1">Review your previous tutoring sessions</p>
                  </div>
                  <button
                    onClick={handleClearSession}
                    className="border border-slate-800 hover:bg-slate-900 text-xs px-3 py-1.5 rounded-lg text-slate-400 hover:text-white transition-all"
                    style={{ background: "none", boxShadow: "none" }}
                  >
                    Clear All
                  </button>
                </div>

                {history.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 space-y-2">
                    <Clock className="h-8 w-8 mx-auto text-slate-600" />
                    <p className="text-sm font-bold">No history yet</p>
                    <p className="text-xs max-w-xs mx-auto">Ask the tutor your first question to save explanations here for study review!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {history.map((item) => (
                      <div 
                        key={item.id}
                        className="bg-slate-900/30 border border-slate-800/80 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-900/50 transition-all"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                            <span>📚 {item.subject}</span>
                            <span>•</span>
                            <span>🎒 {item.grade}</span>
                            <span>•</span>
                            <span>🗣️ {item.language}</span>
                            <span>•</span>
                            <span className="text-slate-500">{item.timestamp}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-200 line-clamp-1">"{item.question}"</p>
                        </div>
                        <button
                          onClick={() => loadHistoryItem(item)}
                          className="bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                          style={{ background: "none", boxShadow: "none" }}
                        >
                          Review <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </main>

    </div>
  );
}
