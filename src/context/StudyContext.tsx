import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { auth, signInWithGoogle } from '../lib/firebase';
import { UserStats, TopicMastery } from '../types';
import { StudyService } from '../lib/studyService';

interface StudyContextType {
  user: User | null;
  loading: boolean;
  stats: UserStats | null;
  mastery: TopicMastery[];
  refreshData: () => Promise<void>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [mastery, setMastery] = useState<TopicMastery[]>([]);

  const refreshData = async () => {
    if (!auth.currentUser) return;
    const [newStats, newMastery] = await Promise.all([
      StudyService.getUserStats(auth.currentUser.uid),
      StudyService.getAllMastery(auth.currentUser.uid)
    ]);
    setStats(newStats);
    setMastery(newMastery);
  };

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      setUser(u);
      if (u) {
        await StudyService.applyDecay(u.uid);
        await StudyService.handleStreak(u.uid);
        await refreshData();
      } else {
        setStats(null);
        setMastery([]);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async () => {
    await signInWithGoogle();
  };

  const logout = async () => {
    await auth.signOut();
  };

  return (
    <StudyContext.Provider value={{ user, loading, stats, mastery, refreshData, login, logout }}>
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
}
