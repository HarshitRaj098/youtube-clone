import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, auth, db, doc, setDoc, getDoc, updateDoc, Timestamp } from './firebase';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { VideoDetails } from './pages/VideoDetails';
import { Search } from './pages/Search';
import { Upload } from './pages/Upload';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loader2 } from 'lucide-react';

import { SidebarProvider } from './context/SidebarContext';

export default function App() {
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Sync user to Firestore
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              displayName: user.displayName || 'Anonymous',
              photoURL: user.photoURL || '',
              email: user.email || '',
              createdAt: Timestamp.now(),
              role: 'user'
            });
          } else {
            // Update profile info but keep createdAt and role
            await updateDoc(userRef, {
              displayName: user.displayName || 'Anonymous',
              photoURL: user.photoURL || '',
              email: user.email || '',
            });
          }
        } catch (error) {
          console.error('Failed to sync user profile:', error);
        }
      }
      setIsAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-950">
        <Loader2 className="animate-spin text-red-600" size={48} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <SidebarProvider>
        <Router>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/video/:id" element={<VideoDetails />} />
              <Route path="/search" element={<Search />} />
              <Route path="/upload" element={<Upload />} />
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </SidebarProvider>
    </ErrorBoundary>
  );
}
