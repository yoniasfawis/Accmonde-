import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/src/lib/firebase";
import { useAuth } from "@/src/contexts/AuthContext";
import { jsPDF } from "jspdf";
import { 
  Play, 
  FileText, 
  CheckCircle, 
  ChevronRight, 
  Download, 
  AlertTriangle,
  Lock,
  List,
  ChevronLeft,
  Shield,
  Eye,
  X,
  Video,
  Book,
  Award
} from "lucide-react";
import { cn } from "@/src/lib/utils";

interface Resource {
  name: string;
  url: string;
  type: string;
}

interface Lesson {
  id: string;
  title: string;
  videoUrl: string;
  resources: Resource[];
  completed: boolean;
}

const MOCK_LESSONS: Lesson[] = [
  {
    id: "l1",
    title: "Introduction to Financial Reporting",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", 
    resources: [
      { name: "Course Syllabus & Outcomes.pdf", url: "#", type: "syllabus" },
      { name: "Syllabus_Appendix.pdf", url: "#", type: "pdf" },
      { name: "AccountingTemplates.xlsx", url: "#", type: "excel" }
    ],
    completed: true,
  },
  {
    id: "l2",
    title: "The Accounting Cycle",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    resources: [
      { name: "Cycle_Diagram.png", url: "#", type: "image" }
    ],
    completed: false,
  },
  {
    id: "l3",
    title: "Double Entry Bookkeeping",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    resources: [],
    completed: false,
  }
];

interface Course {
  id: string;
  title: string;
  description: string;
  previewVideoUrl?: string;
}

export default function CourseDetail() {
  const { courseId } = useParams();
  const { userData } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>(MOCK_LESSONS);
  const [activeLesson, setActiveLesson] = useState<Lesson>(MOCK_LESSONS[0]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    setLoading(true);
    try {
      const docRef = doc(db, "courses", courseId!);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCourse({
          id: docSnap.id,
          title: data.title,
          description: data.description,
          previewVideoUrl: data.previewVideoUrl,
        });

        if (data.previewVideoUrl) {
          handleFetchPreview(data.previewVideoUrl);
        }
      }
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchPreview = async (url: string) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || (window as any).process?.env?.GEMINI_API_KEY || process.env.API_KEY || (window as any).process?.env?.API_KEY;
      const response = await fetch(url, {
        headers: {
          'x-goog-api-key': apiKey || '',
        },
      });
      if (response.ok) {
        const blob = await response.blob();
        setPreviewBlobUrl(URL.createObjectURL(blob));
      }
    } catch (error) {
       console.error("Error fetching preview video:", error);
    }
  };

  const toggleComplete = (lessonId: string) => {
    setLessons(prev => prev.map(l => 
      l.id === lessonId ? { ...l, completed: !l.completed } : l
    ));
  };

  const progress = Math.round((lessons.filter(l => l.completed).length / lessons.length) * 100);

  const generateCertificate = () => {
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4",
    });

    const userName = userData?.displayName || userData?.email || "Valued Trainee";
    const courseTitle = course?.title || "Professional Accounting Module";
    const date = new Date().toLocaleDateString();

    // Background
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(0, 0, 297, 210, "F");

    // Border
    doc.setDrawColor(37, 99, 235); // blue-600
    doc.setLineWidth(5);
    doc.rect(10, 10, 277, 190);

    // Content
    doc.setTextColor(15, 23, 42); // slate-900
    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.text("Certificate of Completion", 148.5, 60, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(20);
    doc.text("This is to certify that", 148.5, 80, { align: "center" });

    doc.setTextColor(37, 99, 235);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.text(userName, 148.5, 100, { align: "center" });

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(20);
    doc.text("has successfully completed the course", 148.5, 120, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.text(courseTitle, 148.5, 135, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.text(`Issued on ${date}`, 148.5, 160, { align: "center" });

    // Decorative Seal
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1);
    doc.circle(250, 160, 15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("OFFICIAL", 250, 158, { align: "center" });
    doc.text("AWARD", 250, 163, { align: "center" });

    doc.save(`${courseTitle.replace(/\s+/g, "_")}_Certificate.pdf`);
  };

  return (
    <div className="flex h-full overflow-hidden bg-slate-50">
      {/* Sidebar: Lessons List */}
      <aside 
        className={cn(
          "bg-white border-r border-slate-200 transition-all duration-300 flex flex-col",
          sidebarOpen ? "w-80" : "w-0"
        )}
      >
        <div className="p-6 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 text-xs uppercase tracking-widest">
              <List size={14} className="text-blue-600" />
              Curriculum
            </h3>
          </div>
          <div className="mb-2 flex justify-between items-end text-[10px] font-bold text-slate-400 uppercase tracking-tight">
            <span>Overall Progress</span>
            <span className="text-slate-900">{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-blue-600 transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>

          {progress === 100 && (
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={generateCertificate}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95"
            >
              <Award size={16} />
              Generate Certificate
            </motion.button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          {lessons.map((lesson, idx) => (
            <button
              key={lesson.id}
              onClick={() => setActiveLesson(lesson)}
              className={cn(
                "w-full text-left p-4 border-b border-slate-50 transition-all flex items-start gap-3 group relative",
                activeLesson.id === lesson.id ? "bg-blue-50/30 border-l-4 border-l-blue-600" : "hover:bg-slate-50"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border transition-all",
                lesson.completed 
                  ? "bg-green-50 border-green-100 text-green-600 shadow-sm" 
                  : activeLesson.id === lesson.id
                    ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200"
                    : "bg-white border-slate-200 text-slate-400"
              )}>
                {lesson.completed ? <CheckCircle size={16} /> : <span className="text-xs font-bold">{idx + 1}</span>}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-sm font-bold leading-tight truncate",
                  activeLesson.id === lesson.id ? "text-blue-900" : "text-slate-600"
                )}>
                  {lesson.title}
                </p>
                <div className="flex items-center gap-3 mt-1.5">
                   <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                    <Play size={10} /> Video
                  </span>
                   <span className="text-[10px] text-slate-300 font-bold flex items-center gap-1">
                    15:00
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <div className="absolute top-6 left-6 z-40 flex items-center gap-2">
           <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2.5 bg-white shadow-sm border border-slate-200 rounded-xl hover:bg-slate-50 transition-all text-slate-600"
           >
             {sidebarOpen ? <ChevronLeft size={20} /> : <List size={20} />}
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 md:p-12">
          <div className="max-w-5xl mx-auto pt-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">
              <Link to="/dashboard" className="hover:text-blue-600 transition-colors">Courses</Link>
              <ChevronRight size={10} />
              <span className="text-slate-900">{course?.title || "Course"} Analysis</span>
            </nav>

            {/* Course Preview Video (if available) */}
            {previewBlobUrl && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12"
              >
                <div className="flex items-center gap-2 text-[10px] font-bold text-purple-600 uppercase tracking-[0.2em] mb-4">
                  <Video size={14} />
                  Professional AI Course Trailer
                </div>
                <div className="aspect-video bg-black rounded-[2rem] overflow-hidden shadow-xl border border-purple-100/50">
                  <video src={previewBlobUrl} controls className="w-full h-full object-cover" />
                </div>
              </motion.div>
            )}

            {/* Video Player */}
            <div className="aspect-video bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl mb-10 border-4 border-white relative group ring-1 ring-slate-200">
              <iframe
                src={activeLesson.videoUrl}
                title={activeLesson.title}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Lesson Info Header */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 mb-16">
              <div className="max-w-2xl">
                <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">{activeLesson.title}</h1>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Professional competency in financial reporting requires a deep understanding of core principles. This module covers the essential relational dynamics between assets, liabilities, and equity within the standard accounting framework.
                </p>
              </div>
              <button
                onClick={() => toggleComplete(activeLesson.id)}
                className={cn(
                  "shrink-0 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-sm transition-all shadow-md active:scale-95",
                  activeLesson.completed 
                    ? "bg-green-100 text-green-700 border border-green-200 shadow-green-100" 
                    : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100"
                )}
              >
                {activeLesson.completed ? (
                  <>
                    <CheckCircle size={20} />
                    Module Completed
                  </>
                ) : (
                  "Mark as Complete"
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {/* Resources Table Style */}
              <div className="md:col-span-2">
                <h4 className="font-bold text-slate-900 text-sm uppercase tracking-widest flex items-center gap-2 mb-6">
                  <FileText size={16} className="text-blue-600" />
                  Technical Resources
                </h4>
                {activeLesson.resources.length > 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    {activeLesson.resources.map((res, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex items-center justify-between p-5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-all group cursor-pointer",
                          res.type === 'syllabus' ? "bg-blue-50/20 border-l-4 border-l-blue-600" : ""
                        )}
                        onClick={() => setSelectedResource(res)}
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                            res.type === 'syllabus' 
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                              : "bg-slate-50 text-slate-400 group-hover:text-blue-600 group-hover:bg-blue-50"
                          )}>
                            {res.type === 'syllabus' ? <Book size={18} /> : <FileText size={18} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-slate-800">{res.name}</p>
                              {res.type === 'syllabus' && (
                                <span className="bg-blue-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter">Strategic</span>
                              )}
                            </div>
                            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider transition-colors group-hover:text-blue-400">
                              {res.type === 'syllabus' ? 'Official Course Syllabus' : `${res.type} Format`}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all">Interactive Preview</span>
                          <Eye size={16} className={cn(
                            "transition-all",
                            res.type === 'syllabus' ? "text-blue-600" : "text-slate-200 group-hover:text-blue-600"
                          )} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-10 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                       <FileText size={28} className="text-slate-300" />
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-10">No analytical documents for this lesson</p>
                  </div>
                )}
              </div>

              {/* Enhanced Security Panel */}
              <div className="md:col-span-1">
                <div className="bg-slate-900 p-8 rounded-3xl text-white relative overflow-hidden shadow-xl border border-slate-800">
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 text-blue-400 font-bold text-[10px] uppercase tracking-widest mb-6">
                      <Shield size={14} />
                      System Integrity
                    </div>
                    <h5 className="font-bold text-lg mb-4 text-slate-100 tracking-tight">Access Controlled</h5>
                    <p className="text-[11px] leading-relaxed text-slate-400 mb-8 italic uppercase opacity-80">
                      Unauthorized recording, reproduction, or redistribution is strictly prohibited and subject to legal action under Ethiopian IP laws.
                    </p>
                    <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-[9px] font-bold text-blue-500 uppercase tracking-widest">
                        <Lock size={12} />
                        Locked Content
                      </div>
                      <span className="text-[8px] bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono">v2.4.0</span>
                    </div>
                  </div>
                  
                  {/* Decorative element */}
                  <div className="absolute -bottom-10 -right-10 opacity-5">
                    <Shield size={200} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Interactive Resource Preview Layer */}
      <AnimatePresence>
        {selectedResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-xl flex items-center justify-center p-6 md:p-12 lg:p-20"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full h-full bg-white rounded-[2.5rem] shadow-2xl relative flex flex-col overflow-hidden"
            >
              {/* Preview Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-2xl border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm">
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 leading-tight">{selectedResource.name}</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{selectedResource.type} Asset • Protected Resource</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <a 
                    href={selectedResource.url} 
                    download 
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-xs hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-900/20"
                  >
                    <Download size={14} />
                    Download File
                  </a>
                  <button 
                    onClick={() => setSelectedResource(null)}
                    className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Preview Content Area */}
              <div className="flex-1 bg-slate-200/50 p-8 flex items-center justify-center relative overflow-hidden">
                {selectedResource.type === 'pdf' || selectedResource.type === 'syllabus' ? (
                  <div className="w-full h-full bg-slate-800 rounded-2xl shadow-inner relative overflow-hidden group">
                    <iframe 
                      src={`${selectedResource.url}#toolbar=0`} 
                      className="w-full h-full border-0"
                      title="Asset Preview"
                    />
                    <div className="absolute inset-0 pointer-events-none border-4 border-slate-900/10 rounded-2xl" />
                  </div>
                ) : (
                  <div className="max-w-md w-full bg-white p-12 rounded-[2rem] shadow-xl text-center border border-slate-100">
                    <div className="w-24 h-24 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100 shadow-inner">
                      <FileText size={48} />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">Preview Not Supported</h4>
                    <p className="text-sm text-slate-500 leading-relaxed mb-10">
                      Standard web-based previews are currently restricted for {selectedResource.type} formats due to security protocols. Please download for local analysis.
                    </p>
                    <a 
                      href={selectedResource.url} 
                      download 
                      className="inline-flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-3xl font-bold text-sm hover:translate-y-[-2px] transition-all shadow-xl shadow-slate-900/20"
                    >
                      Initialize Download Repository
                    </a>
                  </div>
                )}

                {/* Technical Overlay */}
                <div className="absolute top-4 right-4 pointer-events-none">
                  <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-[9px] font-mono text-slate-400 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    PREVIEW_V_4.2 // SECURE_VIEWER
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
