import React from 'react';
import { Shield, Lock, Eye, Trash2, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface PrivacyPolicyProps {
  onBack?: () => void;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-12">
      <div className="max-w-3xl mx-auto">
        {onBack && (
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-8 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Application
          </button>
        )}

        <header className="mb-12">
          <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-200">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-4">Privacy Policy</h1>
          <p className="text-slate-500 font-mono text-sm uppercase tracking-wider">Last Updated: May 2026 • Version 1.0</p>
        </header>

        <div className="space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <Lock className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-bold">1. Data Collection</h2>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-3xl text-slate-600 leading-relaxed space-y-4">
              <p>We collect only the minimum data required to provide our educational services:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Authentication:</strong> Email address for secure login and account recovery.</li>
                <li><strong>Academic Progress:</strong> Study history, quiz scores, and exam attempts to calculate readiness indices.</li>
                <li><strong>Technical Data:</strong> Device type and app interaction logs to improve app stability.</li>
              </ul>
              <p className="font-medium text-slate-900 italic">We do NOT collect precise location, contacts, or biometric data.</p>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Eye className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-bold">2. AI Usage & Transparency</h2>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-3xl text-slate-600 leading-relaxed">
              <p>This application uses Artificial Intelligence (AI) to provide grading, feedback, and study suggestions. Users acknowledge that:</p>
              <ul className="list-disc pl-5 mt-4 space-y-2">
                <li>AI evaluation is automated and may not always be perfectly accurate.</li>
                <li>AI-generated feedback is for educational assistance only and does not constitute official exam scoring.</li>
                <li>Individual study data is processed by AI models to generate personalized insights.</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-bold">3. Data Retention & Deletion</h2>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-3xl text-slate-600 leading-relaxed">
              <p>Users have full control over their data. You may request account deletion at any time through the app settings. Upon deletion, all personal data, performance history, and credentials will be permanently removed from our active databases.</p>
            </div>
          </section>

          <footer className="pt-12 border-t border-slate-200 text-slate-400 text-sm italic">
            <p>© 2026 KVIS Prep Master. This app is designed for educational use by students aged 13-17. By using this application, you agree to these terms.</p>
          </footer>
        </div>
      </div>
    </div>
  );
};
