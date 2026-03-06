import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, CheckSquare, History, User } from 'lucide-react';

export default function Layout() {
  const { user, logout, loading } = useAuth();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex bg-gray-50 h-screen font-sans">
      <nav className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="p-6 text-2xl font-black tracking-tight text-blue-600 flex items-center gap-2">
            <CheckSquare className="w-8 h-8"/>
            TodoPro
          </div>
          <div className="mt-8 flex flex-col gap-1 px-4">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors font-medium">
              <CheckSquare className="w-5 h-5"/>
              Tasks
            </Link>
            <Link to="/history" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors font-medium">
              <History className="w-5 h-5"/>
              History
            </Link>
            <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors font-medium">
              <User className="w-5 h-5"/>
              Profile
            </Link>
          </div>
        </div>
        <div className="p-4 border-t border-gray-100">
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors font-medium">
            <LogOut className="w-5 h-5"/>
            Logout
          </button>
        </div>
      </nav>

      {/* Mobile Nav Top */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:hidden z-10">
        <div className="text-xl font-black text-blue-600 flex items-center gap-2">
          <CheckSquare className="w-6 h-6"/>
          TodoPro
        </div>
        <button onClick={logout} className="p-2 text-gray-500 hover:text-red-600 transition-colors">
          <LogOut className="w-5 h-5"/>
        </button>
      </div>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 mt-16 md:mt-0 relative">
        <Outlet />
      </main>

      {/* Mobile Nav Bottom */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-100 flex items-center justify-around px-4 md:hidden pb-safe">
        <Link to="/" className="p-2 flex flex-col items-center text-gray-500 hover:text-blue-600 transition-colors">
          <CheckSquare className="w-6 h-6"/>
          <span className="text-[10px] mt-1 font-medium">Tasks</span>
        </Link>
        <Link to="/history" className="p-2 flex flex-col items-center text-gray-500 hover:text-blue-600 transition-colors">
          <History className="w-6 h-6"/>
          <span className="text-[10px] mt-1 font-medium">History</span>
        </Link>
        <Link to="/profile" className="p-2 flex flex-col items-center text-gray-500 hover:text-blue-600 transition-colors">
          <User className="w-6 h-6"/>
          <span className="text-[10px] mt-1 font-medium">Profile</span>
        </Link>
      </nav>
    </div>
  );
}
