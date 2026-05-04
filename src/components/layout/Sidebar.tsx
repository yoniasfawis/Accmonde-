import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/src/contexts/AuthContext";
import { auth } from "@/src/lib/firebase";
import { 
  LayoutDashboard, 
  BookOpen, 
  CreditCard, 
  LogOut, 
  Shield, 
  FileText,
  Lock
} from "lucide-react";
import { cn } from "@/src/lib/utils";

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const location = useLocation();

  const navItems = [
    { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { id: "courses", label: "My Courses", path: "/dashboard", icon: BookOpen },
    { id: "payment", label: "Payment & Access", path: "/dashboard", icon: CreditCard },
  ];

  if (isAdmin) {
    navItems.push({ id: "admin", label: "Master Control", path: "/admin", icon: Shield });
  }

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0 shrink-0">
      <div className="p-6 border-b border-slate-800">
        <Link to="/dashboard" className="block">
          <h1 className="text-2xl font-bold tracking-tight text-blue-400">ACCMONDE</h1>
          <p className="text-[10px] uppercase tracking-widest text-slate-400 mt-1">
            Accounting & Finance Institute
          </p>
        </Link>
      </div>

      <nav className="flex-1 py-6">
        <div className="px-6 mb-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Student Portal
        </div>
        <div className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={cn(
                "flex items-center px-6 py-3 text-sm font-medium transition-all duration-200",
                location.pathname === item.path
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
            >
              <item.icon size={18} className="mr-3 opacity-70" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="p-6 bg-slate-950/50">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <div className="text-[11px] text-slate-400 uppercase font-bold tracking-tight">
            Single-Device Session Active
          </div>
        </div>
        <div className="text-[10px] text-slate-500 italic leading-snug">
          "Unauthorized sharing is prohibited. Account monitored for IP integrity."
        </div>
        
        <button
          onClick={() => auth.signOut()}
          className="mt-6 flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-red-400 transition-colors w-full"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
