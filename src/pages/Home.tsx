import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { auth, db } from "@/src/lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertCircle, Loader2, Shield, Lock } from "lucide-react";
import { cn } from "@/src/lib/utils";

const authSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  agreeTerms: z.boolean().refine(val => val === true, "You must agree to the terms"),
});

type AuthFormData = z.infer<typeof authSchema>;

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { agreeTerms: false },
  });

  const onSubmit = async (data: AuthFormData) => {
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, data.email, data.password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, data.email, data.password);
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email: data.email,
          role: "student",
          enrolledCourses: [],
          createdAt: new Date().toISOString(),
          safetyCode: `ACC-${Math.floor(100 + Math.random() * 900)}-${Math.random().toString(36).substring(7).toUpperCase()}`
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden">
      {/* Left Column: Brand & Security Message */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 p-20 flex-col justify-between text-white relative">
        <div className="relative z-10">
          <div className="mb-16">
            <h1 className="text-3xl font-bold tracking-tight text-blue-400">ACCMONDE</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-1 font-bold">
              Professional Accounting & Finance Institute
            </p>
          </div>
          
          <div className="max-w-md">
            <h2 className="text-5xl font-bold leading-tight mb-8 tracking-tight">
              Elite Training for <span className="text-blue-500 italic">Financial Leaders.</span>
            </h2>
            <p className="text-slate-400 text-lg mb-12 leading-relaxed">
              Secure, industry-standard learning portal for Ethiopia's premier accounting certifications. 
              IP-monitored, single-device enforcement for maximum content integrity.
            </p>

            <div className="space-y-6">
              {[
                { title: "IP Integrity Monitoring", desc: "Session-locked access for single-device security." },
                { title: "Manual CBE & Telebirr Verification", desc: "Local payment support with 24h approval turnaround." },
                { title: "IFRS & IPSAS Certified Content", desc: "Curriculum aligned with current global standards." }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-900/50 flex items-center justify-center shrink-0 border border-blue-500/30">
                    <CheckCircle2 size={14} className="text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">{item.title}</h4>
                    <p className="text-xs text-slate-500 leading-snug mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest border-t border-slate-800 pt-8">
            <Lock size={12} />
            Encrypted Content Access • System Integrity Secured
          </div>
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-600/5 to-transparent pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      </div>

      {/* Right Column: Auth Portal */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-12">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">ACCMONDE</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mt-1 font-bold">Portal Entry</p>
          </div>

          <div className="mb-10 text-center lg:text-left">
            <h3 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {isLogin ? "System Login" : "Trainee Registration"}
            </h3>
            <p className="text-slate-500 text-sm font-medium">
              {isLogin ? "Secure credentials required for access." : "Establish your professional learning account."}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Corporate Email</label>
              <input
                {...register("email")}
                type="email"
                placeholder="trainee@accmonde.com"
                className={cn(
                  "w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all text-sm font-medium",
                  errors.email && "border-red-500 bg-red-50"
                )}
              />
              {errors.email && <p className="mt-1.5 text-[10px] font-bold text-red-600 uppercase">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                className={cn(
                  "w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-white outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all text-sm font-medium",
                  errors.password && "border-red-500 bg-red-50"
                )}
              />
              {errors.password && <p className="mt-1.5 text-[10px] font-bold text-red-600 uppercase">{errors.password.message}</p>}
            </div>

            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex items-start gap-3">
                <input
                  {...register("agreeTerms")}
                  type="checkbox"
                  id="terms"
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
                />
                <label htmlFor="terms" className="text-[10px] text-slate-500 leading-relaxed font-medium uppercase tracking-tight">
                  Authorized access only. I agree that sharing account data or multiple concurrent sessions will result in permanent suspension.
                </label>
              </div>
              {errors.agreeTerms && <p className="mt-2 text-[10px] font-bold text-red-600 uppercase">{errors.agreeTerms.message}</p>}
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs font-bold uppercase tracking-tight">
                <AlertCircle size={16} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              disabled={loading}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Shield size={18} />}
              {isLogin ? "Authenticate Access" : "Create Secured Account"}
            </button>
          </form>

          <p className="mt-10 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            {isLogin ? "New to Accmonde?" : "Standard Access?"}{" "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-600 hover:underline inline-flex items-center gap-1"
            >
              {isLogin ? "Register Portal" : "Login Securely"} 
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
