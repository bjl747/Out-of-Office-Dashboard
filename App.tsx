import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Task } from '../types';
import { ChevronDown, ChevronUp, ExternalLink, CheckCircle } from 'lucide-react';

export function CoverageTab() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{id: string, field: 'placed' | 'completed', value: boolean} | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
      setTasks(tasksData);
    });
    return () => unsubscribe();
  }, []);

  const handleCheckboxChange = async (id: string, field: 'talkedTo' | 'submitted' | 'placed' | 'completed', value: boolean) => {
    if ((field === 'placed' || field === 'completed') && value === true) {
      setConfirmModal({ id, field, value });
      return;
    }
    try {
      await updateDoc(doc(db, 'tasks', id), { [field]: value });
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  const confirmAction = async () => {
    if (!confirmModal) return;
    try {
      await updateDoc(doc(db, 'tasks', confirmModal.id), { [confirmModal.field]: confirmModal.value });
    } catch (error) {
      console.error("Error updating document: ", error);
    }
    setConfirmModal(null);
  };

  const handleCoverageNotesChange = async (id: string, notes: string) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { coverageNotes: notes });
    } catch (error) {
      console.error("Error updating coverage notes: ", error);
    }
  };

  const activeTasks = tasks.filter(t => !t.placed && !t.completed);
  const completedTasks = tasks.filter(t => t.placed || t.completed);

  const renderTask = (task: Task) => (
    <div key={task.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setExpandedId(expandedId === task.id ? null : task.id!)}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            {expandedId === task.id ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
          </button>
          <h3 className="font-medium text-lg text-gray-900 min-w-[150px]">{task.name}</h3>
          
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={task.talkedTo || false} 
                onChange={(e) => handleCheckboxChange(task.id!, 'talkedTo', e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">Talked To</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={task.submitted || false} 
                onChange={(e) => handleCheckboxChange(task.id!, 'submitted', e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">Submitted</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={task.placed || false} 
                onChange={(e) => handleCheckboxChange(task.id!, 'placed', e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">Placed</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={task.completed || false} 
                onChange={(e) => handleCheckboxChange(task.id!, 'completed', e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
              />
              <span className="text-sm text-gray-700">Completed</span>
            </label>
          </div>
        </div>
        
        {task.salesforceLink && (
          <a 
            href={task.salesforceLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
          >
            Salesforce Account
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
      
      {expandedId === task.id && (
        <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-gray-50 flex gap-6">
          <div className="flex-1 space-y-3">
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Original Notes</h4>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{task.notes || 'No notes provided.'}</p>
            </div>
            <div className="flex gap-4 text-sm text-gray-600">
              <div><span className="font-medium">Availability:</span> {task.availabilityDate || 'N/A'}</div>
              <div><span className="font-medium">Currently Submitted Out:</span> {task.isSubmittedOut ? 'Yes' : 'No'}</div>
            </div>
          </div>
          
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Coverage Notes</h4>
            <textarea
              value={task.coverageNotes || ''}
              onChange={(e) => handleCoverageNotesChange(task.id!, e.target.value)}
              placeholder="Add your coverage notes here... (Auto-saves)"
              className="w-full h-32 p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          Active Coverage
          <span className="bg-indigo-100 text-indigo-700 py-0.5 px-2.5 rounded-full text-xs">{activeTasks.length}</span>
        </h2>
        <div className="space-y-4">
          {activeTasks.length > 0 ? activeTasks.map(renderTask) : (
            <div className="text-center py-8 bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">
              No active tasks. Add one from the Input tab.
            </div>
          )}
        </div>
      </section>

      {completedTasks.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            Completed
            <span className="bg-gray-100 text-gray-700 py-0.5 px-2.5 rounded-full text-xs">{completedTasks.length}</span>
          </h2>
          <div className="space-y-4 opacity-75">
            {completedTasks.map(renderTask)}
          </div>
        </section>
      )}

      {confirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Action</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to mark this task as <span className="font-semibold">{confirmModal.field}</span>? It will be moved to the Completed section.
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setConfirmModal(null)} 
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmAction} 
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
