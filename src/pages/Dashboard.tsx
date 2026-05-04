import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/src/lib/firebase";
import { useAuth } from "@/src/contexts/AuthContext";
import { motion } from "motion/react";
import { 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  BookOpen, 
  Shield, 
  CreditCard, 
  AlertTriangle,
  Play,
  X,
  Video
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";

interface Course {
  id: string;
  title: string;
  description: string;
  priceETB: number;
  priceUSD: number;
  progress?: number;
  lessonsCompleted?: number;
  totalLessons?: number;
  enrolled?: boolean;
  previewVideoUrl?: string;
}

const COURSES = [
  { 
    id: "acc-basics", 
    title: "Accounting Basics", 
    description: "Master the fundamental principles of accounting, including the double-entry system, journals, and ledgers.",
    priceETB: 2500,
    priceUSD: 45,
    enrolled: true, 
    progress: 45, 
    lessonsCompleted: 9, 
    totalLessons: 20 
  },
  { 
    id: "acc-business", 
    title: "Accounting for Business Owners", 
    description: "Essential financial knowledge for entrepreneurs to manage cash flow, understand statements, and make informed decisions.",
    priceETB: 3500,
    priceUSD: 65,
    enrolled: true, 
    progress: 0, 
    lessonsCompleted: 0, 
    totalLessons: 15 
  },
  { 
    id: "complete-acc", 
    title: "Complete Practical Accounting", 
    description: "A hands-on guide to real-world accounting processes, focusing on practical implementation and documentation.",
    priceETB: 5000,
    priceUSD: 95,
    enrolled: false, 
    totalLessons: 22 
  },
  { 
    id: "peachtree", 
    title: "Peachtree Accounting", 
    description: "Comprehensive training on Sage 50 (Peachtree) software for automated bookkeeping and financial reporting.",
    priceETB: 4000,
    priceUSD: 75,
    enrolled: false, 
    totalLessons: 12 
  },
];

export default function Dashboard() {
  const { userData } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [selectedCourseForPayment, setSelectedCourseForPayment] = useState<Course | null>(null);
  const [paymentOption, setPaymentOption] = useState<"ETB" | "USD">("ETB");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [fetchingVideo, setFetchingVideo] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    if (previewVideo) {
      handleFetchVideo(previewVideo);
    } else {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      setBlobUrl(null);
    }
  }, [previewVideo]);

  const handleFetchVideo = async (url: string) => {
    setFetchingVideo(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY || (window as any).process?.env?.GEMINI_API_KEY || process.env.API_KEY || (window as any).process?.env?.API_KEY;
      const response = await fetch(url, {
        headers: {
          'x-goog-api-key': apiKey || '',
        },
      });
      if (!response.ok) throw new Error("Failed to fetch video resource");
      const blob = await response.blob();
      const bUrl = URL.createObjectURL(blob);
      setBlobUrl(bUrl);
    } catch (error) {
      console.error("Error fetching video:", error);
      setBlobUrl(url);
    } finally {
      setFetchingVideo(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "courses"));
      const firebaseCourses = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Course[];

      // Merge with mock enrollments
      const merged = (firebaseCourses.length > 0 ? firebaseCourses : COURSES).map(fc => {
        const mock = COURSES.find(m => m.id === fc.id);
        return {
          ...fc,
          enrolled: mock ? mock.enrolled : false,
          progress: mock ? mock.progress : 0,
          lessonsCompleted: mock ? mock.lessonsCompleted : 0,
          totalLessons: fc.totalLessons || (mock ? mock.totalLessons : 0),
          priceETB: fc.priceETB || (mock ? mock.priceETB : 0),
          priceUSD: fc.priceUSD || (mock ? mock.priceUSD : 0),
        };
      });
      setCourses(merged);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayment = () => {
    setPaymentProcessing(true);
    // Mimic API delay
    setTimeout(() => {
      setPaymentProcessing(false);
      alert(`Payment of ${paymentOption === "ETB" ? "ETB " + selectedCourseForPayment?.priceETB : "$" + selectedCourseForPayment?.priceUSD} successful! Authorization code will be sent to ${userData?.email}.`);
      setSelectedCourseForPayment(null);
    }, 2000);
  };

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Enrolled Courses</div>
          <div className="text-3xl font-bold text-slate-900">
            {courses.filter(c => c.enrolled).length} <span className="text-sm font-normal text-slate-400">/ {courses.length}</span>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Average Progress</div>
          <div className="text-3xl font-bold text-slate-900">22%</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
          <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Certification Value</div>
          <div className="text-3xl font-bold text-slate-900">Corporate <span className="text-sm font-medium text-blue-500">Gold</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: My Courses */}
        <div className="xl:col-span-2 space-y-12">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-full min-h-[400px]">
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <BookOpen size={18} className="text-blue-600" />
                My Enrolled Courses
              </h3>
              <button className="text-xs text-blue-600 font-bold hover:underline uppercase tracking-tight">
                View Full Catalog
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
              {courses.filter(c => c.enrolled).map((course, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  key={course.id}
                  className="p-5 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors uppercase text-sm tracking-tight">{course.title}</h4>
                    <span className={cn(
                      "text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider",
                      (course.progress ?? 0) > 0 ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-600"
                    )}>
                      {(course.progress ?? 0) > 0 ? "In Progress" : "New Access"}
                    </span>
                  </div>
                  
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-3">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-1000" 
                      style={{ width: `${course.progress}%` }} 
                    />
                  </div>
                  
                  <div className="flex justify-between items-center mt-1">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                      {course.progress}% Complete <span className="mx-1 text-slate-300">•</span> {course.lessonsCompleted}/{course.totalLessons} Lessons
                    </div>
                    <Link 
                      to={`/course/${course.id}`}
                      className="text-xs font-bold text-blue-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0"
                    >
                      Resume <ArrowRight size={14} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Recommended Catalog */}
          <div className="pt-4 pb-10">
            <h3 className="font-bold text-slate-900 text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 mb-8">
              <Shield size={14} className="text-blue-600" />
              Comprehensive Course Catalog
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
              {courses.filter(c => !c.enrolled).map((course, i) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  key={course.id}
                  className="bg-white border border-slate-200 p-8 rounded-[2.5rem] hover:border-blue-600 transition-all group flex flex-col shadow-sm hover:shadow-2xl hover:shadow-blue-900/5"
                >
                  <div className="flex-1">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <BookOpen size={24} />
                    </div>
                    <h3 className="font-bold text-base text-slate-800 mb-3 group-hover:text-blue-600 transition-colors uppercase tracking-tight leading-tight">{course.title}</h3>
                    <p className="text-xs text-slate-500 mb-8 line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                  <div className="pt-8 border-t border-slate-50 flex justify-between items-center mt-auto">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Duration</span>
                      <span className="text-xs text-slate-900 font-bold">{course.totalLessons} Comprehensive Lessons</span>
                    </div>
                    <div className="flex gap-3">
                        {course.previewVideoUrl && (
                          <button 
                            onClick={() => setPreviewVideo(course.previewVideoUrl!)}
                            className="text-[11px] font-bold text-purple-600 flex items-center gap-2 transition-all uppercase tracking-wider bg-purple-50 px-5 py-3 rounded-2xl hover:bg-purple-100"
                          >
                            <Video size={16} /> Preview
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setSelectedCourseForPayment(course);
                            setPaymentOption("ETB");
                          }}
                          className="text-[11px] font-bold text-blue-600 flex items-center gap-2 group-hover:gap-3 transition-all uppercase tracking-wider bg-blue-50 px-5 py-3 rounded-2xl hover:bg-blue-600 hover:text-white"
                        >
                          Enroll <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar Panels */}
          <div className="space-y-6">
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-5 flex items-center">
                <CreditCard size={18} className="mr-2 text-slate-400" /> 
                Quick Enrollment
              </h3>
              <div className="grid grid-cols-1 gap-3 mb-6">
                <button 
                  onClick={() => {
                    const firstCourse = courses.find(c => !c.enrolled);
                    if (firstCourse) {
                      setSelectedCourseForPayment(firstCourse);
                      setPaymentOption("ETB");
                    }
                  }}
                  className="border border-slate-200 rounded-xl p-3 text-left hover:bg-slate-50 transition-all group"
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-1 group-hover:text-blue-600">Local ETB</div>
                  <div className="text-xs font-bold text-slate-700">Chapa / CBE / Telebirr</div>
                </button>
                <button 
                  onClick={() => {
                    const firstCourse = courses.find(c => !c.enrolled);
                    if (firstCourse) {
                      setSelectedCourseForPayment(firstCourse);
                      setPaymentOption("USD");
                    }
                  }}
                  className="border border-slate-200 rounded-xl p-3 text-left hover:bg-slate-50 transition-all group"
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-1 group-hover:text-blue-600">Global USD</div>
                  <div className="text-xs font-bold text-slate-700">PayPal / Stripe</div>
                </button>
              </div>
              <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex items-start space-x-3">
                <AlertTriangle size={18} className="text-blue-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-blue-800 leading-relaxed font-medium">
                  Manual bank transfer receipts are reviewed within 24 hours. Your <b>Safety Code</b> will be generated upon approval.
                </div>
              </div>
            </section>
  
            <section className="bg-slate-900 rounded-xl p-6 border border-slate-800 text-white flex flex-col">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Legal Compliance</h3>
              <p className="text-[10px] text-slate-400 leading-relaxed italic uppercase opacity-80">
                Unauthorized recording, reproduction, redistribution, or sharing of any course material is strictly prohibited and subject to legal action under Ethiopian intellectual property law.
              </p>
              <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center">
                <span className="text-[9px] text-slate-600 font-bold tracking-tight">SYSTEM INTEGRITY: SECURE</span>
                <button className="text-[9px] bg-slate-800 border border-slate-700 px-2 py-1 rounded hover:bg-slate-700 font-bold uppercase transition-colors">
                  Terms
                </button>
              </div>
            </section>
          </div>
        </div>

        <AnimatePresence>
          {previewVideo && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="w-full max-w-4xl aspect-video bg-black rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-white/10"
              >
                <button 
                  onClick={() => setPreviewVideo(null)}
                  className="absolute top-6 right-6 w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all z-10"
                >
                  <X size={24} />
                </button>
                
                <div className="w-full h-full flex items-center justify-center bg-black">
                  {fetchingVideo ? (
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
                      <p className="text-purple-400 text-xs font-bold uppercase tracking-widest">Decrypting AI Media...</p>
                    </div>
                  ) : blobUrl ? (
                    <video 
                      src={blobUrl} 
                      className="w-full h-full object-cover"
                      controls 
                      autoPlay 
                    />
                  ) : (
                    <p className="text-slate-500 text-sm">Failed to load preview.</p>
                  )}
                </div>
                
                <div className="absolute bottom-6 left-6 pointer-events-none">
                  <div className="bg-purple-600/90 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2 border border-purple-400/20">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    AI Generated Course Preview
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment Modal */}
        <AnimatePresence>
          {selectedCourseForPayment && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-slate-900/95 backdrop-blur-2xl flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 30 }}
                className="w-full max-w-lg bg-white rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col"
              >
                {/* Header */}
                <div className="p-10 border-b border-slate-100 relative">
                  <button 
                    onClick={() => setSelectedCourseForPayment(null)}
                    className="absolute top-8 right-8 w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
                  >
                    <X size={20} />
                  </button>
                  <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-xl shadow-blue-200">
                    <CreditCard size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">Secure Enrollment</h3>
                  <p className="text-xs text-slate-500 font-medium">{selectedCourseForPayment.title}</p>
                </div>

                {/* Body */}
                <div className="p-10 space-y-8">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Currency Architecture</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setPaymentOption("ETB")}
                        className={cn(
                          "p-6 rounded-3xl border-2 transition-all text-left group",
                          paymentOption === "ETB" 
                            ? "border-blue-600 bg-blue-50/50" 
                            : "border-slate-100 hover:border-slate-200"
                        )}
                      >
                        <div className={cn(
                          "text-[10px] font-bold uppercase mb-1 transition-colors",
                          paymentOption === "ETB" ? "text-blue-600" : "text-slate-400"
                        )}>Local Assets</div>
                        <div className="text-xl font-bold text-slate-900">ETB {selectedCourseForPayment.priceETB}</div>
                      </button>
                      <button 
                        onClick={() => setPaymentOption("USD")}
                        className={cn(
                          "p-6 rounded-3xl border-2 transition-all text-left group",
                          paymentOption === "USD" 
                            ? "border-blue-600 bg-blue-50/50" 
                            : "border-slate-100 hover:border-slate-200"
                        )}
                      >
                        <div className={cn(
                          "text-[10px] font-bold uppercase mb-1 transition-colors",
                          paymentOption === "USD" ? "text-blue-600" : "text-slate-400"
                        )}>Global Value</div>
                        <div className="text-xl font-bold text-slate-900">${selectedCourseForPayment.priceUSD}</div>
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                      <span>Course Value</span>
                      <span>{paymentOption === "ETB" ? "ETB " + selectedCourseForPayment.priceETB : "$" + selectedCourseForPayment.priceUSD}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold text-blue-600">
                      <span>System Processing</span>
                      <span>FREE</span>
                    </div>
                    <div className="h-px bg-slate-200" />
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Valuation</span>
                      <span className="text-2xl font-black text-slate-900">
                        {paymentOption === "ETB" ? "ETB " + selectedCourseForPayment.priceETB : "$" + selectedCourseForPayment.priceUSD}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={handleProcessPayment}
                    disabled={paymentProcessing}
                    className="w-full bg-slate-900 text-white rounded-[2rem] py-6 font-bold text-sm hover:translate-y-[-2px] transition-all active:scale-95 shadow-2xl shadow-slate-900/20 disabled:opacity-50 disabled:translate-y-0"
                  >
                    {paymentProcessing ? "VALIDATING TRANSACTION..." : `INITIALIZE ${paymentOption} CHECKOUT`}
                  </button>

                  <p className="text-[9px] text-center text-slate-400 font-medium px-4 leading-relaxed">
                    By proceeding, you authorize the acquisition of the intellectual assets contained within this module. Access is tied to the unique identity of <b>{userData?.email}</b>.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
}
