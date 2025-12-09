import React, { createContext, useContext, useState } from "react";
import { useAuth } from "./AuthContext";

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { authFetch } = useAuth();
  const [assigned, setAssigned] = useState([]);
  const [created, setCreated] = useState([]);

  const fetchAssigned = async () => {
    const res = await authFetch("/tasks/assigned");
    if (res.ok) setAssigned(await res.json());
  };

  const fetchCreated = async () => {
    const res = await authFetch("/tasks/created");
    if (res.ok) setCreated(await res.json());
  };

  const createTask = async (data) => {
    const res = await authFetch("/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res;
  };

  const updateTask = async (id, body) => {
    const res = await authFetch(`/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res;
  };

  const deleteTask = async (id) => {
    const res = await authFetch(`/tasks/${id}`, { method: "DELETE" });
    return res;
  };

  return (
    <TaskContext.Provider value={{ assigned, created, fetchAssigned, fetchCreated, createTask, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
