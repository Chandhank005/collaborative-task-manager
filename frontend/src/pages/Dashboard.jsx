import React, { useEffect } from "react";
import { useTasks } from "../contexts/TaskContext";
import { useAuth } from "../contexts/AuthContext";

export default function Dashboard() {
  const { fetchAssigned, fetchCreated, assigned, created } = useTasks();
  const { user } = useAuth();

  useEffect(() => {
    fetchAssigned();
    if (user && user.role === "manager") fetchCreated();
  }, [user]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <section className="bg-white dark:bg-gray-800 p-4 rounded shadow">
        <h3 className="font-semibold">Assigned to me</h3>
        <ul className="mt-3 space-y-2">
          {assigned.length === 0 && <li className="text-sm text-gray-500">No tasks assigned</li>}
          {assigned.map((t) => (
            <li key={t._id} className="p-2 border rounded">
              <div className="font-medium">{t.title}</div>
              <div className="text-sm text-gray-500">{t.description}</div>
              <div className="text-xs mt-1">Status: {t.status}</div>
            </li>
          ))}
        </ul>
      </section>

      {user && user.role === "manager" && (
        <section className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h3 className="font-semibold">Created by me</h3>
          <ul className="mt-3 space-y-2">
            {created.length === 0 && <li className="text-sm text-gray-500">No created tasks</li>}
            {created.map((t) => (
              <li key={t._id} className="p-2 border rounded">
                <div className="font-medium">{t.title}</div>
                <div className="text-sm text-gray-500">{t.description}</div>
                <div className="text-xs mt-1">Assigned: {t.assignedTo?.name || t.assignedTo}</div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
