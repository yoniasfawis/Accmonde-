import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  CreditCard, 
  Settings, 
  TrendingUp, 
  Plus, 
  Mail, 
  ShieldCheck,
  X,
  Eye,
  FileBadge,
  LayoutDashboard,
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  BookOpen,
  DollarSign,
  Video,
  Loader2,
  ExternalLink
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { GoogleGenAI } from "@google/genai";
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  orderBy
} from "firebase/firestore";
import { db } from "@/src/lib/firebase"; // Assuming firebase is initialized here

interface Course {
  id: string;
  title: string;
  description: string;
  priceETB: number;
  priceUSD: number;
  totalLessons: number;
  thumbnail?: string;
  previewVideoUrl?: string;
}

const MOCK_TRAINEES = [
  { id: "u1", name: "Dawit Habte", email: "dawit@example.com", phone: "+251911223344", courses: ["IFRS", "IPSAS"], status: "active" },
  { id: "u2", name: "Sara Bekele", email: "sara@example.com", phone: "+251922334455", courses: ["Accounting Basics"], status: "active" },
  { id: "u3", name: "Abebe Kebede", email: "abebe@example.com", phone: "+251933445566", courses: ["Peachtree"], status: "inactive" },
];

const MOCK_TRANSACTIONS = [
  { id: "t1", user: "Dawit Habte", amount: "5,000 ETB", gateway: "Chapa", status: "success", date: "2026-05-01" },
  { id: "t2", user: "Sara Bekele", amount: "$150", gateway: "Stripe", status: "success", date: "2026-05-02" },
  { id: "t3", user: "Unknown User", amount: "3,500 ETB", gateway: "Telebirr", status: "pending", date: "2026-05-04", receipt: "https://example.com/receipt.jpg" },
];

export default function Admin() {
  const [activeTab, setActiveTab] = useState("trainees");
  const [enrollModal, setEnrollModal] = useState(false);
  
  // Course Management State
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatingPreview, setGeneratingPreview] = useState<string | null>(null);
  const [courseModal, setCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priceETB: 0,
    priceUSD: 0,
    totalLessons: 0,
    thumbnail: ""
  });

  useEffect(() => {
    if (activeTab === "content") {
      fetchCourses();
    }
  }, [activeTab]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "courses"), orderBy("title"));
      const querySnapshot = await getDocs(q);
      const fetchedCourses = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Course[];
      setCourses(fetchedCourses);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCourseModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        title: course.title,
        description: course.description,
        priceETB: course.priceETB,
        priceUSD: course.priceUSD,
        totalLessons: course.totalLessons,
        thumbnail: course.thumbnail || ""
      });
    } else {
      setEditingCourse(null);
      setFormData({
        title: "",
        description: "",
        priceETB: 0,
        priceUSD: 0,
        totalLessons: 0,
        thumbnail: ""
      });
    }
    setCourseModal(true);
  };

  const handleSaveCourse = async () => {
    if (!formData.title || !formData.description) {
      return;
    }

    setLoading(true);
    try {
      const sanitizedData = {
        ...formData,
        priceETB: Number(formData.priceETB) || 0,
        priceUSD: Number(formData.priceUSD) || 0,
        totalLessons: Number(formData.totalLessons) || 0,
      };

      if (editingCourse) {
        const courseRef = doc(db, "courses", editingCourse.id);
        await updateDoc(courseRef, sanitizedData);
      } else {
        await addDoc(collection(db, "courses"), sanitizedData);
      }
      setCourseModal(false);
      fetchCourses();
    } catch (error) {
      console.error("Error saving course:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this course? This action cannot be undone.")) return;
    
    setLoading(true);
    try {
      await deleteDoc(doc(db, "courses", id));
      fetchCourses();
    } catch (error) {
      console.error("Error deleting course:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePreview = async (course: Course) => {
    // 1. Check API Key Dialog using the standard platform pattern
    const aistudio = (window as any).aistudio;
    if (!aistudio) {
      alert("AI Studio environment interface not found.");
      return;
    }
    
    if (!(await aistudio.hasSelectedApiKey())) {
      await aistudio.openSelectKey();
      // Proceeding as if selection was successful per skill guidelines
    }

    setGeneratingPreview(course.id);
    try {
      // 2. Initialize GenAI right before the call to ensure fresh key
      const apiKey = process.env.GEMINI_API_KEY || (window as any).process?.env?.GEMINI_API_KEY || process.env.API_KEY || (window as any).process?.env?.API_KEY;
      if (!apiKey) throw new Error("Gemini API Key not found. Please ensure it is set in the environment.");

      const ai = new GoogleGenAI({ apiKey });

      // 3. Generate Video
      const prompt = `Create a high-quality 5-second cinematic trailer for the accounting course: "${course.title}". 
      Highlight these features: ${course.description.substring(0, 500)}. 
      Visual style: Professional, modern corporate office, digital dashboards, educational confidence, high-end 3D motion graphics.`;
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-lite-generate-preview',
        prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      // 4. Poll for completion (Wait 10 seconds between checks as per skill)
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("Video generation completed but no URI was returned.");

      // 5. Store the URI in Firestore
      const courseRef = doc(db, "courses", course.id);
      await updateDoc(courseRef, {
        previewVideoUrl: downloadLink
      });

      fetchCourses();
      alert("Professional AI preview generated and linked to course successfully!");
    } catch (error: any) {
      console.error("Video Generation Error:", error);
      if (error?.message?.includes("Requested entity was not found")) {
        // Reset and prompt again if key is invalid
        await aistudio.openSelectKey();
      } else {
        alert("Failed to generate video: " + (error.message || "Unknown error"));
      }
    } finally {
      setGeneratingPreview(null);
    }
  };

  return (
    <div className="flex bg-slate-50 h-full overflow-hidden font-sans">
      {/* Admin Sidebar */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col shadow-2xl relative z-10">
        <div className="p-8 border-b border-slate-800">
          <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Master Terminal</h2>
          <p className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Administration</p>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          {[
            { id: "trainees", icon: Users, label: "Trainee Management" },
            { id: "transactions", icon: CreditCard, label: "Financial Logs" },
            { id: "analytics", icon: TrendingUp, label: "System Analytics" },
            { id: "content", icon: Settings, label: "Portal Operations" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all group",
                activeTab === item.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              )}
            >
              <item.icon size={18} className={cn(
                "transition-transform group-hover:scale-110",
                activeTab === item.id ? "text-white" : "text-slate-500"
              )} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-slate-800">
          <div className="flex items-center gap-3 p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs">A</div>
            <div>
              <p className="text-[10px] font-bold text-slate-300">ADMIN SESSION</p>
              <p className="text-[9px] text-blue-400 font-mono">active_root_01</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-1 overflow-y-auto p-10 lg:p-16">
        <div className="max-w-7xl mx-auto">
          {activeTab === "trainees" && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                  <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-3">
                    <LayoutDashboard size={14} />
                    Directory Services
                  </div>
                  <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Trainee Database</h1>
                </div>
                <button 
                  onClick={() => setEnrollModal(true)}
                  className="bg-slate-900 text-white px-8 py-4 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-200 active:scale-95"
                >
                  <Plus size={20} />
                  Authorize Enrollment
                </button>
              </div>

              {/* Advanced Filtering UI Mock */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                   <input 
                    type="text" 
                    placeholder="Search by name, ID or email..."
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-600/20 outline-none"
                   />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                   <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                    <Filter size={14} /> Filter
                   </button>
                   <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                    <Download size={14} /> Export
                   </button>
                </div>
              </div>

              <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Official Entity</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Contact Matrix</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Access Vectors</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Integrity Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {MOCK_TRAINEES.map((trainee) => (
                      <tr key={trainee.id} className="hover:bg-slate-50/30 transition-all group">
                        <td className="px-8 py-6">
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{trainee.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-wider">{trainee.id}</p>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1.5">
                            <span className="text-xs text-slate-600 flex items-center gap-2">
                              <Mail size={12} className="text-slate-400" />
                              {trainee.email}
                            </span>
                            <span className="text-xs text-slate-600 flex items-center gap-2">
                              <ShieldCheck size={12} className="text-slate-400" />
                              {trainee.phone}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-wrap gap-1.5">
                            {trainee.courses.map((c, i) => (
                              <span key={i} className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200/50">
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-4">
                              <span className={cn(
                                "text-[9px] font-bold uppercase px-3 py-1 rounded-full border",
                                trainee.status === "active" 
                                  ? "bg-green-50 text-green-700 border-green-100" 
                                  : "bg-red-50 text-red-700 border-red-100"
                              )}>
                                {trainee.status}
                              </span>
                              <button className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-blue-600 hover:bg-blue-50 transition-all">
                                <Settings size={16} />
                              </button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "content" && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                  <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-3">
                    <Settings size={14} />
                    Course Logistics
                  </div>
                  <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Portal Operations</h1>
                </div>
                <button 
                  onClick={() => handleOpenCourseModal()}
                  className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-sm font-bold flex items-center gap-3 transition-all hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 active:scale-95"
                >
                  <Plus size={20} />
                  Provision New Course
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading && courses.length === 0 ? (
                  <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase tracking-widest">
                    Synchronizing Course Data...
                  </div>
                ) : courses.length === 0 ? (
                  <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase tracking-widest border-2 border-dashed border-slate-200 rounded-[3rem]">
                    No Active Courses Found in Database
                  </div>
                ) : (
                  courses.map((course) => (
                    <div 
                      key={course.id}
                      className="bg-white border border-slate-200 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all group relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <BookOpen size={24} />
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleGeneratePreview(course)}
                            disabled={generatingPreview === course.id}
                            title="Generate AI Video Preview"
                            className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all disabled:opacity-50"
                          >
                            {generatingPreview === course.id ? (
                              <Loader2 size={18} className="animate-spin" />
                            ) : (
                              <Video size={18} />
                            )}
                          </button>
                          <button 
                            onClick={() => handleOpenCourseModal(course)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-bold text-lg text-slate-900 mb-1 tracking-tight">{course.title}</h3>
                      {course.previewVideoUrl && (
                        <a 
                          href={course.previewVideoUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold text-purple-600 hover:text-purple-700 mb-2 group/link"
                        >
                          <div className="w-1 h-1 rounded-full bg-purple-600 animate-pulse" />
                          View AI Preview
                          <ExternalLink size={10} className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                        </a>
                      )}
                      <p className="text-xs text-slate-500 mb-8 line-clamp-3 leading-relaxed h-12">
                        {course.description}
                      </p>
                      
                      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Valuation</span>
                          <span className="text-sm font-bold text-slate-900">{course.priceETB} ETB / ${course.priceUSD}</span>
                        </div>
                        <span className="text-[10px] font-bold bg-slate-100 px-3 py-1 rounded-full text-slate-500 uppercase">
                          {course.totalLessons} Lessons
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeTab === "transactions" && (
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="mb-12">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-3">
                  <CreditCard size={14} />
                  Revenue Operations
                </div>
                <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Financial Intelligence</h1>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Total Revenue / Local</p>
                   <p className="text-4xl font-bold text-slate-900 mb-2">640,000 <span className="text-lg text-slate-400">ETB</span></p>
                   <div className="flex items-center gap-2 text-green-600 text-[10px] font-bold">
                     <TrendingUp size={12} /> +12.5% vs last month
                   </div>
                   <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                     <CreditCard size={80} />
                   </div>
                </div>
                <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-200 relative overflow-hidden group">
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Total Revenue / FX</p>
                   <p className="text-4xl font-bold text-white mb-2">$12,450 <span className="text-lg text-slate-500">USD</span></p>
                   <div className="flex items-center gap-2 text-blue-400 text-[10px] font-bold font-mono">
                     SWIFT VERIFIED
                   </div>
                   <div className="absolute top-0 right-0 p-4 opacity-10">
                     <ShieldCheck size={80} className="text-blue-500" />
                   </div>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm group">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Pending Verifications</p>
                   <p className="text-4xl font-bold text-orange-500 mb-2">14 <span className="text-lg text-slate-300">ITEMS</span></p>
                   <button className="text-[10px] font-bold text-blue-600 hover:underline">Review All Manual Transfers</button>
                </div>
              </div>

              <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Payer Identifier</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Quantum</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Gateway Protocol</th>
                      <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Transaction State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {MOCK_TRANSACTIONS.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/30 transition-all group">
                        <td className="px-8 py-6 font-bold text-slate-900">{tx.user}</td>
                        <td className="px-8 py-6 font-mono text-xs text-slate-600">{tx.amount}</td>
                        <td className="px-8 py-6">
                           <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded lowercase tracking-wider">
                            {tx.gateway}.endpoint
                           </span>
                        </td>
                        <td className="px-8 py-6">
                           <div className="flex items-center gap-4">
                              <span className={cn(
                                "text-[9px] font-bold uppercase px-3 py-1 rounded-full border",
                                tx.status === "success" 
                                  ? "bg-green-50 text-green-700 border-green-100" 
                                  : "bg-orange-50 text-orange-700 border-orange-100"
                              )}>
                                {tx.status}
                              </span>
                              {tx.receipt && (
                                <button className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors">
                                  <Eye size={14} /> Audit Receipt
                                </button>
                              )}
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Manual Enrollment Modal - Enhanced styling */}
      {/* Course Creation/Editing Modal */}
      {courseModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[110] flex items-center justify-center p-6 overflow-y-auto">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white w-full max-w-2xl p-10 rounded-[2.5rem] shadow-2xl relative border border-slate-100 my-auto"
          >
            <button 
              onClick={() => setCourseModal(false)}
              className="absolute top-8 right-8 w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all hover:bg-slate-100"
            >
              <X size={20} />
            </button>
            
            <div className="mb-10">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <Settings size={32} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">
                {editingCourse ? "Update Resource Configuration" : "Provision New Course Resource"}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">Configure the system-level course details for the trainee distribution network.</p>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Course Title</label>
                  <input 
                    type="text" 
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Advanced Financial Reporting"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Total Modules / Lessons</label>
                  <input 
                    type="number" 
                    value={formData.totalLessons}
                    onChange={(e) => setFormData({...formData, totalLessons: parseInt(e.target.value)})}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Professional Abstract (Description)</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Detailed course summary..."
                  rows={4}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Base Valuation (ETB)</label>
                  <div className="relative group">
                    <span className="absolute left-5 top-1/2 -track-y-1/2 text-slate-400 font-bold text-xs uppercase group-focus-within:text-blue-600 transition-colors">ETB</span>
                    <input 
                      type="number" 
                      value={formData.priceETB || ""}
                      onChange={(e) => setFormData({...formData, priceETB: e.target.value === "" ? 0 : parseFloat(e.target.value)})}
                      className="w-full pl-16 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">System FX (USD Equivalent)</label>
                  <div className="relative group">
                    <DollarSign className="absolute left-5 top-1/2 -track-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={16} />
                    <input 
                      type="number" 
                      value={formData.priceUSD || ""}
                      onChange={(e) => setFormData({...formData, priceUSD: e.target.value === "" ? 0 : parseFloat(e.target.value)})}
                      className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6">
                <button 
                  onClick={handleSaveCourse}
                  disabled={loading || !formData.title}
                  className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShieldCheck size={22} />
                      {editingCourse ? "Commit Updates to Repository" : "Authorize System Entry"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {enrollModal && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white w-full max-w-lg p-10 rounded-[2.5rem] shadow-2xl relative border border-slate-100"
          >
            <button 
              onClick={() => setEnrollModal(false)}
              className="absolute top-8 right-8 w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all hover:bg-slate-100"
            >
              <X size={20} />
            </button>
            
            <div className="mb-10">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                <FileBadge size={32} />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Manual Authorization</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Overwrite existing security protocols to provide direct course access to a verified trainee account.</p>
            </div>

            <div className="space-y-8">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Trainee Credentials (Email)</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <input 
                    type="email" 
                    placeholder="account@learning.et"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Target Objective (Course)</label>
                <select className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold text-sm appearance-none">
                  <option>Accounting Basics</option>
                  <option>IFRS Mastery Course</option>
                  <option>Complete Practical Accounting</option>
                  <option>Advanced Audit Principles</option>
                </select>
              </div>

              <div className="pt-4">
                <button className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 active:scale-95">
                  <ShieldCheck size={22} />
                  Authorize & Issue Safety Code
                </button>
                <p className="text-center mt-5 text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Transaction Logged as: Root_Override</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
