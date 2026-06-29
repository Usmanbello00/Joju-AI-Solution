import React, { useState } from 'react';
import { Attendant } from '../types';
import { Plus, Trash2, Edit2, UserPlus, Key, Users, Check, X, ShieldAlert, RefreshCw } from 'lucide-react';

interface AttendantsProps {
  attendants: Attendant[];
  refreshData: () => void;
}

export default function Attendants({ attendants, refreshData }: AttendantsProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit form states
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editError, setEditError] = useState('');

  const resetForm = () => {
    setName('');
    setPassword('');
    setFormError('');
    setIsAdding(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !password.trim()) {
      setFormError('Both name and password are required.');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    try {
      const res = await fetch('/api/attendants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), password: password.trim() })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to register attendant.');
      }

      resetForm();
      refreshData();
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (attendant: Attendant) => {
    setEditingId(attendant.id);
    setEditName(attendant.name);
    setEditPassword(attendant.password || '***');
    setEditError('');
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) {
      setEditError('Name is required.');
      return;
    }

    try {
      const payload: any = { name: editName.trim() };
      // Only send password if it's not the placeholder
      if (editPassword.trim() !== '***' && editPassword.trim() !== '') {
        payload.password = editPassword.trim();
      }

      const res = await fetch(`/api/attendants/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to modify attendant.');
      }

      setEditingId(null);
      refreshData();
    } catch (err: any) {
      setEditError(err.message || 'Error occurred while updating.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this attendant? This will remove their profile and they won\'t be able to log in.')) {
      return;
    }

    try {
      const res = await fetch(`/api/attendants/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error('Failed to delete attendant.');
      }

      refreshData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-xs border border-slate-200/80">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            <span>Attendants & Cashiers Accounts</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-sans">
            Register and manage shift attendants, set login passwords, and monitor system access.
          </p>
        </div>

        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            id="btn-add-attendant"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            <UserPlus className="h-4 w-4" />
            <span>Register New Attendant</span>
          </button>
        )}
      </div>

      {formError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-start gap-3 text-xs">
          <ShieldAlert className="h-5 w-5 text-rose-500 mt-0.5 shrink-0" />
          <p className="font-semibold leading-relaxed">{formError}</p>
        </div>
      )}

      {/* Add New Attendant Panel */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-sm tracking-wide text-slate-200 flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-blue-400" />
              <span>New Cashier Registration</span>
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="att-new-name" className="bloch text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">
                Full Name
              </label>
              <input
                type="text"
                id="att-new-name"
                required
                placeholder="e.g. Fatima Abubakar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-600 text-slate-100 font-medium"
              />
            </div>

            <div>
              <label htmlFor="att-new-password" className="bloch text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">
                Access Password / PIN
              </label>
              <input
                type="password"
                id="att-new-password"
                required
                placeholder="Secure password or numeric lock code"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-600 text-slate-100 font-medium"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-5 py-2 rounded-xl transition-all shadow-md flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Registering...</span>
                </>
              ) : (
                <span>Confirm Registration</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Attendants List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            Active Accounts ({attendants.length})
          </span>
          <span className="bg-blue-50 border border-blue-100 text-blue-600 px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase">
            Attendant Mode Enabled
          </span>
        </div>

        <div className="divide-y divide-slate-150">
          {attendants.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Users className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium">No attendants registered on this Joju Ventures system yet.</p>
            </div>
          ) : (
            attendants.map((attendant) => {
              const isEditing = editingId === attendant.id;
              return (
                <div key={attendant.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                  {isEditing ? (
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Name</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg px-3 py-1.5 w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Password/PIN</label>
                          <input
                            type="password"
                            value={editPassword}
                            onChange={(e) => setEditPassword(e.target.value)}
                            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold rounded-lg px-3 py-1.5 w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      {editError && <p className="text-[10px] text-rose-500 font-bold">{editError}</p>}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 rounded-xl flex items-center justify-center font-bold text-indigo-700 uppercase font-sans text-xs shrink-0 shadow-sm">
                        {attendant.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 tracking-tight">{attendant.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-indigo-700 bg-indigo-50 font-bold px-1.5 py-0.5 rounded leading-none shrink-0 font-mono">
                            CASHIER
                          </span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                            <Key className="h-3 w-3 inline text-slate-300" /> Passcode Setup: ••••••
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleSaveEdit(attendant.id)}
                          className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all shadow-sm"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Save Changes</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleStartEdit(attendant)}
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-all flex items-center gap-1 text-[11px] font-bold font-sans"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(attendant.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all flex items-center gap-1 text-[11px] font-bold font-sans"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
