// src/components/StudyAIAgent.jsx
import React, { useState, useEffect } from 'react';
import { PlusCircle, BookOpen, Calendar, CheckCircle, Circle, Trash2, Edit2, Brain, TrendingUp, Moon, Sun } from 'lucide-react';

const StudyAIAgent = () => {
  const [units, setUnits] = useState([]);
  const [studyPlan, setStudyPlan] = useState(null);
  const [showAddUnit, setShowAddUnit] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  
  const [newUnit, setNewUnit] = useState({
    code: '',
    name: '',
    examDate: '',
    weekTopics: '',
    hoursPerWeek: 5,
    difficulty: 'medium'
  });

  useEffect(() => {
    const savedUnits = localStorage.getItem('studyUnits');
    const savedPlan = localStorage.getItem('studyPlan');
    const savedDarkMode = localStorage.getItem('darkMode');
    
    if (savedUnits) setUnits(JSON.parse(savedUnits));
    if (savedPlan) setStudyPlan(JSON.parse(savedPlan));
    if (savedDarkMode) setDarkMode(JSON.parse(savedDarkMode));
  }, []);

  useEffect(() => {
    localStorage.setItem('studyUnits', JSON.stringify(units));
  }, [units]);

  useEffect(() => {
    if (studyPlan) {
      localStorage.setItem('studyPlan', JSON.stringify(studyPlan));
    }
  }, [studyPlan]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const addUnit = () => {
    if (!newUnit.code || !newUnit.name) return;
    
    if (editingUnit !== null) {
      const updated = [...units];
      updated[editingUnit] = { ...newUnit, id: units[editingUnit].id };
      setUnits(updated);
      setEditingUnit(null);
    } else {
      setUnits([...units, { ...newUnit, id: Date.now() }]);
    }
    
    setNewUnit({
      code: '',
      name: '',
      examDate: '',
      weekTopics: '',
      hoursPerWeek: 5,
      difficulty: 'medium'
    });
    setShowAddUnit(false);
  };

  const deleteUnit = (id) => {
    setUnits(units.filter(u => u.id !== id));
  };

  const startEdit = (index) => {
    setEditingUnit(index);
    setNewUnit(units[index]);
    setShowAddUnit(true);
  };

  const generateStudyPlan = async () => {
    if (units.length === 0) return;
    
    setLoading(true);
    
    setTimeout(() => {
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const plan = {
        weekStart: new Date().toISOString().split('T')[0],
        totalHours: units.reduce((sum, u) => sum + parseInt(u.hoursPerWeek), 0),
        days: []
      };

      days.forEach((day, dayIndex) => {
        const sessions = [];
        
        units.forEach((unit, unitIndex) => {
          const sessionsPerWeek = Math.ceil(unit.hoursPerWeek / 1.5);
          
          if (unitIndex % 7 === dayIndex || (unitIndex + 3) % 7 === dayIndex) {
            const topics = unit.weekTopics.split(',').map(t => t.trim()).filter(t => t);
            const topicIndex = Math.floor(dayIndex / 2) % (topics.length || 1);
            const topic = topics[topicIndex] || 'Core concepts review';
            
            sessions.push({
              id: `${unit.id}-${dayIndex}`,
              unitCode: unit.code,
              unitName: unit.name,
              topic: topic,
              duration: unit.difficulty === 'hard' ? 2 : unit.difficulty === 'medium' ? 1.5 : 1,
              type: dayIndex === 6 ? 'revision' : 'learning',
              completed: false,
              priority: unit.difficulty === 'hard' ? 'high' : unit.difficulty === 'medium' ? 'medium' : 'low'
            });
          }
        });

        if (dayIndex === 6 && sessions.length > 2) {
          sessions.splice(2);
        }

        plan.days.push({
          day,
          date: new Date(Date.now() + dayIndex * 86400000).toISOString().split('T')[0],
          sessions: sessions.sort((a, b) => {
            const priority = { high: 3, medium: 2, low: 1 };
            return priority[b.priority] - priority[a.priority];
          }),
          totalHours: sessions.reduce((sum, s) => sum + s.duration, 0)
        });
      });

      setStudyPlan(plan);
      setLoading(false);
    }, 1500);
  };

  const toggleSession = (dayIndex, sessionId) => {
    const updated = { ...studyPlan };
    const session = updated.days[dayIndex].sessions.find(s => s.id === sessionId);
    if (session) {
      session.completed = !session.completed;
      setStudyPlan(updated);
    }
  };

  const calculateProgress = () => {
    if (!studyPlan) return 0;
    const total = studyPlan.days.reduce((sum, d) => sum + d.sessions.length, 0);
    const completed = studyPlan.days.reduce((sum, d) => 
      sum + d.sessions.filter(s => s.completed).length, 0);
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  const bgColor = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const cardBg = darkMode ? 'bg-gray-800' : 'bg-white';
  const textColor = darkMode ? 'text-gray-100' : 'text-gray-900';
  const textMuted = darkMode ? 'text-gray-400' : 'text-gray-600';
  const borderColor = darkMode ? 'border-gray-700' : 'border-gray-200';

  return (
    <div className={`min-h-screen ${bgColor} ${textColor} transition-colors duration-200`}>
      <div className={`${cardBg} border-b ${borderColor} sticky top-0 z-10`}>
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-2xl font-bold">Study AI Agent</h1>
                <p className={`text-sm ${textMuted}`}>Your intelligent study companion</p>
              </div>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} hover:opacity-80`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {units.length === 0 && !studyPlan && (
          <div className={`${cardBg} rounded-xl p-8 mb-8 text-center border ${borderColor}`}>
            <BookOpen className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Welcome to Study AI Agent</h2>
            <p className={`${textMuted} mb-6 max-w-2xl mx-auto`}>
              Turn academic overwhelm into clear, achievable daily action. Add your units below to generate your personalized study plan.
            </p>
            <button
              onClick={() => setShowAddUnit(true)}
              className="bg-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-600 inline-flex items-center gap-2"
            >
              <PlusCircle className="w-5 h-5" />
              Add Your First Unit
            </button>
          </div>
        )}

        {studyPlan && (
          <div className={`${cardBg} rounded-xl p-6 mb-8 border ${borderColor}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-green-500" />
                Weekly Progress
              </h3>
              <span className="text-3xl font-bold text-blue-500">{calculateProgress()}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${calculateProgress()}%` }}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${textMuted}`}>Total Hours</p>
                <p className="text-2xl font-bold">{studyPlan.totalHours}h</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${textMuted}`}>Units</p>
                <p className="text-2xl font-bold">{units.length}</p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${textMuted}`}>Sessions</p>
                <p className="text-2xl font-bold">
                  {studyPlan.days.reduce((sum, d) => sum + d.sessions.length, 0)}
                </p>
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} p-4 rounded-lg`}>
                <p className={`text-sm ${textMuted}`}>Completed</p>
                <p className="text-2xl font-bold text-green-500">
                  {studyPlan.days.reduce((sum, d) => sum + d.sessions.filter(s => s.completed).length, 0)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Your Units</h2>
            <button
              onClick={() => setShowAddUnit(true)}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Add Unit
            </button>
          </div>

          {showAddUnit && (
            <div className={`${cardBg} rounded-xl p-6 mb-4 border ${borderColor}`}>
              <h3 className="font-bold mb-4">{editingUnit !== null ? 'Edit Unit' : 'Add New Unit'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Unit Code (e.g., SCO 100)"
                  value={newUnit.code}
                  onChange={(e) => setNewUnit({ ...newUnit, code: e.target.value })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor}`}
                />
                <input
                  type="text"
                  placeholder="Unit Name"
                  value={newUnit.name}
                  onChange={(e) => setNewUnit({ ...newUnit, name: e.target.value })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor}`}
                />
                <input
                  type="date"
                  value={newUnit.examDate}
                  onChange={(e) => setNewUnit({ ...newUnit, examDate: e.target.value })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor}`}
                />
                <select
                  value={newUnit.difficulty}
                  onChange={(e) => setNewUnit({ ...newUnit, difficulty: e.target.value })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor}`}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                <input
                  type="number"
                  placeholder="Hours per week"
                  value={newUnit.hoursPerWeek}
                  onChange={(e) => setNewUnit({ ...newUnit, hoursPerWeek: parseInt(e.target.value) })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor}`}
                  min="1"
                  max="20"
                />
                <input
                  type="text"
                  placeholder="Topics (comma separated)"
                  value={newUnit.weekTopics}
                  onChange={(e) => setNewUnit({ ...newUnit, weekTopics: e.target.value })}
                  className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} border ${borderColor} md:col-span-2`}
                />
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={addUnit}
                  className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
                >
                  {editingUnit !== null ? 'Update' : 'Add'} Unit
                </button>
                <button
                  onClick={() => {
                    setShowAddUnit(false);
                    setEditingUnit(null);
                    setNewUnit({
                      code: '',
                      name: '',
                      examDate: '',
                      weekTopics: '',
                      hoursPerWeek: 5,
                      difficulty: 'medium'
                    });
                  }}
                  className={`px-6 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} hover:opacity-80`}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {units.map((unit, index) => (
              <div key={unit.id} className={`${cardBg} rounded-xl p-4 border ${borderColor}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg">{unit.code}</h3>
                    <p className={`text-sm ${textMuted}`}>{unit.name}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(index)} className="text-blue-500 hover:text-blue-600">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteUnit(unit.id)} className="text-red-500 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-4 text-sm">
                  <span className={`${textMuted}`}>{unit.hoursPerWeek}h/week</span>
                  <span className={`capitalize ${
                    unit.difficulty === 'hard' ? 'text-red-500' : 
                    unit.difficulty === 'medium' ? 'text-yellow-500' : 
                    'text-green-500'
                  }`}>
                    {unit.difficulty}
                  </span>
                  {unit.examDate && (
                    <span className={textMuted}>📅 {new Date(unit.examDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {units.length > 0 && (
            <button
              onClick={generateStudyPlan}
              disabled={loading}
              className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-4 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Generating Your Intelligent Study Plan...
                </>
              ) : (
                <>
                  <Calendar className="w-5 h-5" />
                  Generate Study Plan
                </>
              )}
            </button>
          )}
        </div>

        {studyPlan && (
          <div>
            <h2 className="text-xl font-bold mb-4">Your Weekly Study Plan</h2>
            <div className="space-y-4">
              {studyPlan.days.map((day, dayIndex) => (
                <div key={dayIndex} className={`${cardBg} rounded-xl p-6 border ${borderColor}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg">{day.day}</h3>
                      <p className={`text-sm ${textMuted}`}>{day.date}</p>
                    </div>
                    <span className={`text-sm ${textMuted}`}>{day.totalHours}h total</span>
                  </div>
                  
                  {day.sessions.length === 0 ? (
                    <p className={`text-sm ${textMuted} italic`}>Rest day - no sessions scheduled</p>
                  ) : (
                    <div className="space-y-3">
                      {day.sessions.map((session) => (
                        <div
                          key={session.id}
                          className={`flex items-start gap-3 p-4 rounded-lg ${
                            darkMode ? 'bg-gray-700' : 'bg-gray-50'
                          } ${session.completed ? 'opacity-60' : ''}`}
                        >
                          <button
                            onClick={() => toggleSession(dayIndex, session.id)}
                            className="mt-1"
                          >
                            {session.completed ? (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            ) : (
                              <Circle className="w-5 h-5 text-gray-400" />
                            )}
                          </button>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold">{session.unitCode}</span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                session.priority === 'high' ? 'bg-red-500/20 text-red-500' :
                                session.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-500' :
                                'bg-green-500/20 text-green-500'
                              }`}>
                                {session.priority}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                darkMode ? 'bg-gray-600' : 'bg-gray-200'
                              }`}>
                                {session.type}
                              </span>
                            </div>
                            <p className={textMuted}>{session.topic}</p>
                            <p className="text-sm text-blue-500 mt-1">{session.duration}h</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyAIAgent;