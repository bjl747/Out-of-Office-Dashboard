import React, { useState, useEffect } from 'react';
import { CoverageTab } from './components/CoverageTab';
import { InputTab } from './components/InputTab';
import { auth, signInGuest } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ClipboardList, PlusCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'coverage' | 'input'>('coverage');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        signInGuest();
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">OOO Dashboard</h1>
            </div>
          </div>
          
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab('coverage')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                activeTab === 'coverage' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              Coverage
            </button>
            <button
              onClick={() => setActiveTab('input')}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                activeTab === 'input' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Input
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'coverage' ? (
          <CoverageTab />
        ) : (
          <InputTab onTaskAdded={() => setActiveTab('coverage')} />
        )}
      </main>
    </div>
  );
}
