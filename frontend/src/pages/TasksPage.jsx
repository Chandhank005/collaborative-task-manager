import React, { useEffect, useState } from "react";
import { useTasks } from "../contexts/TaskContext";
import { useAuth } from "../contexts/AuthContext";

function TaskItem({ t, onUpdate, onDelete }) {
  return (
    <div className="p-3 border rounded flex justify-between items-start">
      <div>
        <div className="font-medium">{t.title}</div>
        <div className="text-sm text-gray-500">{t.description}</div>
      </div>
      <div className="space-y-2 text-right">
        <div className="text-xs">{t.status}</div>
        <div className="flex gap-2">
          <button className="text-sm px-2 py-1 bg-green-500 text-white rounded" onClick={() => onUpdate(t._id, { status: t.status === 'pending' ? 'completed' : 'pending' })}>{t.status === 'pending' ? 'Complete' : 'Reopen'}</button>
          <button className="text-sm px-2 py-1 bg-red-500 text-white rounded" onClick={() => onDelete(t._id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function TasksPage() {
  const { assigned, created, fetchAssigned, fetchCreated, updateTask, deleteTask, createTask } = useTasks();
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", description: "", assignedTo: "" });

  useEffect(() => { fetchAssigned(); if (user?.role === 'manager') fetchCreated(); }, [user]);

  const onCreate = async (e) => {
    e.preventDefault();
    await createTask(form);
    setForm({ title: "", description: "", assignedTo: "" });
    fetchCreated();
  };

  const onUpdate = async (id, body) => { await updateTask(id, body); fetchAssigned(); fetchCreated(); };
  const onDelete = async (id) => { await deleteTask(id); fetchAssigned(); fetchCreated(); };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {user?.role === 'manager' && (
        <form onSubmit={onCreate} className="p-4 bg-white dark:bg-gray-800 rounded shadow space-y-3">
          <h3 className="font-semibold">Create Task</h3>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
          <input value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} placeholder="Assignee userId" className="w-full p-2 rounded bg-gray-50 dark:bg-gray-700" />
          <div><button className="px-4 py-2 bg-blue-600 text-white rounded">Create</button></div>
        </form>
      )}

      <section>
        <h4 className="mb-2">Assigned to me</h4>
        <div className="space-y-2">{assigned.map((t) => <TaskItem key={t._id} t={t} onUpdate={onUpdate} onDelete={onDelete} />)}</div>
      </section>

      {user?.role === 'manager' && (
        <section>
          <h4 className="mb-2">Created by me</h4>
          <div className="space-y-2">{created.map((t) => <TaskItem key={t._id} t={t} onUpdate={onUpdate} onDelete={onDelete} />)}</div>
        </section>
      )}
    </div>
  );
}
