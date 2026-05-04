import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/src/contexts/AuthContext";
import { auth } from "@/src/lib/firebase";
import { LogOut, BookOpen, User as UserIcon, Shield } from "lucide-react";

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  if (location.pathname === "/") return null;

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#0A2540] rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">AC</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-[#0A2540]">Accmonde</span>
        </Link>
      </div>

      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="text-sm font-medium flex items-center gap-1 hover:text-[#0A2540] transition-colors">
          <BookOpen size={16} />
          Courses
        </Link>

        {isAdmin && (
          <Link to="/admin" className="text-sm font-medium flex items-center gap-1 hover:text-[#0A2540] transition-colors">
            <Shield size={16} />
            Admin
          </Link>
        )}

        <div className="h-4 w-px bg-gray-200 mx-2" />

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
              <UserIcon size={16} className="text-gray-600" />
            </div>
            <span className="text-xs font-medium text-gray-700 hidden md:block">{user?.email}</span>
          </div>
          <button
            onClick={() => auth.signOut()}
            className="text-gray-400 hover:text-red-500 transition-colors tooltip"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}
