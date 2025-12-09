import React from "react";
import { useAuth } from "../contexts/AuthContext";

export default function AuthPage({ onLogin }) {
  const { login, signup } = useAuth();
  const [isSignup, setIsSignup] = React.useState(false);
  const [form, setForm] = React.useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = React.useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (isSignup) {
      const res = await signup(form);
      if (res && res.user) {
        const l = await login({ email: form.email, password: form.password });
        if (l.ok) onLogin();
      } else setError(res.message || "Signup failed");
    } else {
      const r = await login({ email: form.email, password: form.password });
      if (r.ok) onLogin(); else setError(r.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded shadow">
      <h2 className="text-2xl mb-4">{isSignup ? "Sign Up" : "Login"}</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        {isSignup && (
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
        )}
        <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
        <input name="password" value={form.password} onChange={handleChange} placeholder="Password" type="password" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
        {isSignup && (
          <select name="role" value={form.role} onChange={handleChange} className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700">
            <option value="user">User</option>
            <option value="manager">Manager</option>
          </select>
        )}

        <div className="flex items-center justify-between">
          <button className="px-4 py-2 bg-blue-600 text-white rounded">{isSignup ? "Sign Up" : "Login"}</button>
          <button type="button" className="text-sm" onClick={() => setIsSignup(!isSignup)}>{isSignup ? "Have an account? Login" : "Create account"}</button>
        </div>

        {error && <div className="text-red-500">{error}</div>}
      </form>
    </div>
  );
}
