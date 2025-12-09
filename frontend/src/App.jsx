import React from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { TaskProvider } from "./contexts/TaskContext";
import NavBar from "./components/NavBar";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import TasksPage from "./pages/TasksPage";

export default function App() {
  const [route, setRoute] = React.useState("/auth");

  return (
    <AuthProvider>
      <TaskProvider>
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors">
          <NavBar onNavigate={setRoute} current={route} />
          <main className="p-4">
            {route === "/auth" && <AuthPage onLogin={() => setRoute("/dashboard")} />}
            {route === "/dashboard" && <Dashboard />}
            {route === "/tasks" && <TasksPage />}
          </main>
        </div>
      </TaskProvider>
    </AuthProvider>
  );
}
