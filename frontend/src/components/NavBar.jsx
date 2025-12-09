import React from "react";
import { useAuth } from "../contexts/AuthContext";

export default function NavBar({ onNavigate, current }) {
  const { user, logout } = useAuth();
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"));

  React.useEffect(() => {
    if (dark) document.documentElement.classList.add("dark"); else document.documentElement.classList.remove("dark");
  }, [dark]);

  return (
    <header className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b">
      <div className="flex items-center gap-4">
        <div className="font-bold cursor-pointer" onClick={() => onNavigate('/dashboard')}>Task Manager</div>
        {user && (
          <>
            <button onClick={() => onNavigate('/dashboard')} className={`text-sm ${current==='/dashboard' ? 'underline':''}`}>Dashboard</button>
            <button onClick={() => onNavigate('/tasks')} className={`text-sm ${current==='/tasks' ? 'underline':''}`}>Tasks</button>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button onClick={() => setDark(!dark)} className="px-2 py-1 border rounded">{dark ? 'Light' : 'Dark'}</button>
        {!user ? (
          <button onClick={() => onNavigate('/auth')} className="px-3 py-1 bg-blue-600 text-white rounded">Login</button>
        ) : (
          <>
            <div className="text-sm">{user.name} ({user.role})</div>
            <button onClick={() => { logout(); onNavigate('/auth'); }} className="px-3 py-1 bg-red-500 text-white rounded">Logout</button>
          </>
        )}
      </div>
    </header>
  );
}
