import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, CheckCircle, Clock, BookOpen, AlertCircle } from 'lucide-react';
import { StudyTask, StudySubject, AppSettings } from '../types';

interface StudyPlannerViewProps {
  settings: AppSettings;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({ settings }) => {
  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    const saved = localStorage.getItem('dailylab_tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Complete AI Research Paper Review', subject: 'Machine Learning', date: new Date().toISOString().split('T')[0], type: 'assignment', completed: false },
      { id: '2', title: 'Midterm Exam Preparation', subject: 'Data Structures', date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], type: 'exam', completed: false }
    ];
  });

  const [subjects, setSubjects] = useState<StudySubject[]>(() => {
    const saved = localStorage.getItem('dailylab_subjects');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Machine Learning', color: 'bg-indigo-500' },
      { id: '2', name: 'Data Structures', color: 'bg-purple-500' },
      { id: '3', name: 'Microeconomics', color: 'bg-emerald-500' }
    ];
  });

  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState(subjects[0]?.name || 'General');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newType, setNewType] = useState<'exam' | 'assignment' | 'study'>('study');

  const [newSubjectName, setNewSubjectName] = useState('');

  const isDark = settings.theme === 'dark';

  useEffect(() => {
    localStorage.setItem('dailylab_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('dailylab_subjects', JSON.stringify(subjects));
  }, [subjects]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: StudyTask = {
      id: Date.now().toString(),
      title: newTitle,
      subject: newSubject,
      date: newDate,
      type: newType,
      completed: false
    };

    setTasks([newTask, ...tasks]);
    setNewTitle('');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-emerald-500', 'bg-amber-500', 'bg-teal-500'];
    const color = colors[subjects.length % colors.length];

    setSubjects([...subjects, { id: Date.now().toString(), name: newSubjectName, color }]);
    setNewSubjectName('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const deleteSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  // Upcoming reminders
  const upcomingTasks = tasks.filter(t => !t.completed);

  return (
    <div className={`flex-1 overflow-y-auto p-6 md:p-10 ${isDark ? 'bg-gray-950 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-500 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Study Planner & Timetable</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Organize subjects, track exam dates, assignment deadlines, and daily study schedules.
            </p>
          </div>
        </div>

        {/* In-app Reminders Banner */}
        {upcomingTasks.length > 0 && (
          <div className={`p-4 rounded-2xl border flex items-center space-x-4 ${
            isDark ? 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200' : 'bg-indigo-50 border-indigo-100 text-indigo-900'
          }`}>
            <AlertCircle className="w-6 h-6 text-indigo-500 shrink-0" />
            <div className="flex-1 text-sm">
              <span className="font-semibold">Active Reminder:</span> You have <span className="font-bold">{upcomingTasks.length}</span> pending study tasks / exam deadlines coming up.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Add Task & Subjects */}
          <div className="space-y-6 md:col-span-1">
            {/* Add Task Form */}
            <form onSubmit={handleAddTask} className={`p-5 rounded-2xl border shadow-sm space-y-4 ${
              isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
            }`}>
              <h3 className="font-bold text-base flex items-center space-x-2">
                <Plus className="w-4 h-4 text-indigo-500" />
                <span>Add Study Task</span>
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Task Title</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Revise Chapter 4..."
                    className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Subject</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                    }`}
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Due Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className={`w-full p-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="study">Study Session</option>
                    <option value="assignment">Assignment</option>
                    <option value="exam">Exam</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-sm transition-all"
                >
                  Add Task
                </button>
              </div>
            </form>

            {/* Manage Subjects */}
            <div className={`p-5 rounded-2xl border shadow-sm space-y-4 ${
              isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
            }`}>
              <h3 className="font-bold text-base flex items-center space-x-2">
                <BookOpen className="w-4 h-4 text-purple-500" />
                <span>Subjects</span>
              </h3>

              <div className="space-y-2">
                {subjects.map(s => (
                  <div key={s.id} className="flex items-center justify-between text-sm py-1">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${s.color}`} />
                      <span>{s.name}</span>
                    </div>
                    <button onClick={() => deleteSubject(s.id)} className="text-gray-400 hover:text-red-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSubject} className="flex space-x-2 pt-2 border-t border-inherit">
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  placeholder="New subject..."
                  className={`flex-1 p-2 rounded-lg border text-xs focus:outline-none ${
                    isDark ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'
                  }`}
                />
                <button type="submit" className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Task List */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Schedule & Deadlines</h3>
              <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {tasks.length} total tasks
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className={`p-10 rounded-2xl border text-center ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No study tasks added yet. Add one using the form on the left.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map(task => {
                  return (
                    <div
                      key={task.id}
                      className={`p-4 rounded-2xl border shadow-sm flex items-center justify-between transition-all ${
                        task.completed
                          ? isDark ? 'bg-gray-900/40 border-gray-800 opacity-60' : 'bg-gray-100 border-gray-200 opacity-60'
                          : isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <button
                          onClick={() => toggleTask(task.id)}
                          className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                            task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : isDark ? 'border-gray-700 hover:border-indigo-500' : 'border-gray-300 hover:border-indigo-500'
                          }`}
                        >
                          {task.completed && <CheckCircle className="w-3.5 h-3.5" />}
                        </button>
                        <div className="space-y-1">
                          <h4 className={`font-medium text-sm md:text-base ${task.completed ? 'line-through' : ''}`}>
                            {task.title}
                          </h4>
                          <div className="flex items-center space-x-3 text-xs">
                            <span className={`px-2 py-0.5 rounded font-medium ${
                              isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {task.subject}
                            </span>
                            <span className={`flex items-center space-x-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                              <Clock className="w-3 h-3" />
                              <span>{task.date}</span>
                            </span>
                            <span className={`uppercase text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              task.type === 'exam' ? 'bg-red-500/15 text-red-500' :
                              task.type === 'assignment' ? 'bg-amber-500/15 text-amber-500' :
                              'bg-indigo-500/15 text-indigo-500'
                            }`}>
                              {task.type}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
