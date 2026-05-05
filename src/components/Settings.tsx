import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { accountService } from '../lib/accountService';
import { Shield, Trash2, LogOut, AlertTriangle, User } from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsProps {
  onShowPrivacy: () => void;
}

export function Settings({ onShowPrivacy }: SettingsProps) {
  const { user, logout } = useStudy();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await accountService.deleteAccount();
      // Redirect or allow logout to handle
      window.location.reload();
    } catch (error) {
      alert('Failed to delete account. Please try again.');
      setIsDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-20">
      <header>
        <h2 className="text-4xl font-black tracking-tight uppercase">System Settings</h2>
        <p className="text-neutral-500 uppercase text-sm font-bold tracking-widest">Configuration & Data Management</p>
      </header>

      <div className="space-y-6">
        {/* User Card */}
        <section className="border-2 border-black p-8 bg-white flex items-center gap-6">
          <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center text-white">
            <User size={32} />
          </div>
          <div>
            <div className="text-[10px] font-black text-neutral-400 uppercase tracking-widest leading-none mb-1">Authenticated Account</div>
            <div className="text-xl font-black uppercase tracking-tight">{user?.email}</div>
          </div>
        </section>

        {/* Legal & Privacy */}
        <section className="border-2 border-black p-8 bg-white space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={20} className="text-blue-600" />
            <h3 className="text-lg font-black uppercase">Privacy & Legal</h3>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <button 
              onClick={onShowPrivacy}
              className="flex-1 border-2 border-black p-4 text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all text-center"
            >
              Review Privacy Policy
            </button>
            <div className="flex-1 bg-slate-50 border border-slate-200 p-4 rounded-xl text-[10px] text-slate-500 font-medium">
              We value your data privacy. This application is compliant with Google Play safety standards for educational software.
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="border-2 border-red-200 p-8 bg-red-50/50 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={20} className="text-red-600" />
            <h3 className="text-lg font-black uppercase text-red-900">Danger Zone</h3>
          </div>
          
          {!showConfirmDelete ? (
            <button 
              onClick={() => setShowConfirmDelete(true)}
              className="w-full border-2 border-red-600 p-4 text-xs font-black uppercase tracking-widest text-red-600 hover:bg-red-600 hover:text-white transition-all"
            >
              Permanently Delete All Data
            </button>
          ) : (
            <div className="space-y-4">
              <p className="text-xs font-bold text-red-900 uppercase tracking-widest">
                Warning: This action is irreversible. All study progress, benchmarks, and history will be purged.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  className="flex-1 bg-red-600 text-white p-4 text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                >
                  {isDeleting ? 'PURGING...' : 'CONFIRM PURGE'}
                  <Trash2 size={14} />
                </button>
                <button 
                  onClick={() => setShowConfirmDelete(false)}
                  disabled={isDeleting}
                  className="flex-1 border-2 border-black p-4 text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </section>

        <button 
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-6 text-xs font-black uppercase tracking-[0.4em] opacity-40 hover:opacity-100 transition-opacity"
        >
          <LogOut size={16} />
          Terminate Global Session
        </button>
      </div>

      <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.2em] text-center italic">
        KVIS Prep Master • Enterprise Compliance v2.1
      </div>
    </div>
  );
}
