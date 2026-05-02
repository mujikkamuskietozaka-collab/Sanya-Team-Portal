
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { onSnapshot, collection, query, orderBy, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import Form from './components/Form';
import JabbarPanel from './components/JabbarPanel';
import { Application } from './types';
import { db, auth } from './lib/firebase';

const App: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribeAuth();
  }, []);

  const isAdmin = user?.email === 'jabbar.melikov@gmail.com';

  useEffect(() => {
    if (!isAdmin) {
      setApplications([]);
      return;
    }

    const q = query(collection(db, 'applications'), orderBy('submittedAt', 'desc'));
    const unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Application[];
      setApplications(apps);
    }, (error) => {
      console.error("Firestore snapshot error:", error);
    });

    return () => unsubscribeSnapshot();
  }, [isAdmin]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Login failed", err);
    }
  };

  const logout = () => signOut(auth);

  const addApplication = async (appData: Omit<Application, 'id' | 'status' | 'submittedAt'>) => {
    try {
      const newApp = {
        ...appData,
        status: 'pending',
        submittedAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'applications'), newApp);
      
      // Also trigger the email notification via our backend
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newApp, id: docRef.id })
      });
    } catch (err) {
      console.error("Save failed", err);
      throw err;
    }
  };

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      // Call our backend to handle the status change and potential emails
      const response = await fetch(`/api/applications/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      if (!response.ok) {
        throw new Error('Server returned error');
      }
    } catch (err) {
      console.error("Update failed", err);
      // Fallback to direct Firestore update if API fails (though snapshot will sync it back if we use Firestore directly)
      try {
        const docRef = doc(db, 'applications', id);
        await updateDoc(docRef, { status });
      } catch (innerErr) {
        console.error("Fallback update failed", innerErr);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-sky-500/30 border-t-sky-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col selection:bg-sky-500/30">
        <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-sky-500/20 group-hover:rotate-12 transition-transform text-white">S</div>
            <span className="text-xl font-bold font-heading tracking-tight uppercase text-white">САНЯ <span className="text-sky-400">ТИМ</span></span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link to="/jabbar" className="text-xs text-sky-400 font-bold uppercase tracking-widest hover:text-white transition-colors">
                  Панель
                </Link>
                <button onClick={logout} className="text-[10px] text-slate-500 uppercase hover:text-red-400 transition-colors">
                  Выйти
                </button>
                <img src={user.photoURL || ''} alt="avatar" className="w-8 h-8 rounded-full border border-sky-500/30" />
              </div>
            ) : (
              <Link to="/jabbar" className="opacity-0 hover:opacity-100 transition-opacity text-[10px] text-slate-700 uppercase tracking-widest px-2 py-1">
                Admin
              </Link>
            )}
          </div>
        </header>

        <main className="flex-grow container mx-auto px-4 py-8 md:py-16">
          <Routes>
            <Route path="/" element={<Form onAdd={addApplication as any} />} />
            <Route 
              path="/jabbar" 
              element={
                isAdmin ? (
                  <JabbarPanel applications={applications} onUpdateStatus={handleStatusChange} />
                ) : user ? (
                  <div className="text-center py-20">
                    <h2 className="text-2xl font-bold mb-4">Доступ запрещен</h2>
                    <p className="text-slate-400">Этот раздел только для Джаббара.</p>
                    <button onClick={logout} className="mt-8 text-sky-400 underline">Выйти</button>
                  </div>
                ) : (
                  <div className="max-w-md mx-auto glass p-10 rounded-[2.5rem] text-center">
                    <h2 className="text-3xl font-bold mb-6 font-heading">Вход для Админа</h2>
                    <button 
                      onClick={login}
                      className="btn-primary w-full py-4 rounded-2xl font-bold flex items-center justify-center space-x-3 text-white"
                    >
                      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.92 3.32-2.12 4.52-1.36 1.36-3.4 2.88-7.88 2.88-7.28 0-13.2-5.88-13.2-13.2S3.04 2 10.32 2c3.96 0 7.04 1.44 9.44 3.72L22.12 3.36C19.84 1.12 16.48 0 12.48 0 5.56 0 0 5.56 0 12.48s5.56 12.48 12.48 12.48c3.76 0 6.64-1.24 8.92-3.64 2.32-2.32 3.04-5.56 3.04-8.24 0-.84-.08-1.52-.16-2.16h-11.8z"/>
                      </svg>
                      <span>Войти через Google</span>
                    </button>
                  </div>
                )
              } 
            />
          </Routes>
        </main>

        <footer className="py-8 text-center text-slate-600 text-xs border-t border-white/5">
          &copy; {new Date().getFullYear()} Sanya Team Recruitment Portal. Managed by Jabbar.
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;

