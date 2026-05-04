import React from "react";
import { useAuth } from "@/src/contexts/AuthContext";
import { Shield, User as UserIcon } from "lucide-react";

export default function Header() {
  const { user, userData } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shadow-sm shrink-0">
      <div className="flex items-center space-x-4">
        <span className="text-slate-400 font-medium text-sm">Welcome back,</span>
        <span className="font-bold text-slate-900">{user?.displayName || "Trainee"}</span>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="bg-blue-50 border border-blue-100 px-3 py-1.5 rounded text-[11px] text-blue-700 font-mono font-bold">
          SAFETY CODE: {userData?.safetyCode || "ACC-992-KLA"}
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 hidden md:block">
            {user?.email}
          </span>
          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600">
            {user?.email?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
