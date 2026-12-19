import React, { useState, useEffect } from 'react';
import { Heart, Activity, Droplets, Brain, Bell, CheckCircle2, RefreshCw } from 'lucide-react';

export default function App() {
  const [vitals, setVitals] = useState({ hr: 72, bp: '118/76', stress: 28, spo2: 98 });
  const [lastCheck, setLastCheck] = useState('Just now');
  const [alerts, setAlerts] = useState([
    { id: 1, time: '10:00 AM', text: 'All vitals look steady. Heart rate 72 bpm, low stress.', done: false },
    { id: 2, time: '9:30 AM', text: 'Good morning! Drink a glass of water and stretch for 2 mins.', done: false },
  ]);

  const runCheck = () => {
    const hr = 65 + Math.floor(Math.random() * 18);
    const stress = 20 + Math.floor(Math.random() * 35);
    const spo2 = 97 + Math.floor(Math.random() * 3);
    const sys = 112 + Math.floor(Math.random() * 14);
    const dia = 72 + Math.floor(Math.random() * 10);
    setVitals({ hr, bp: `${sys}/${dia}`, stress, spo2 });
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastCheck(now);
    const tip = stress > 45
      ? `Stress nudged to ${stress}%. Try 4-7-8 breathing for 2 minutes.`
      : `Heart rate ${hr} bpm & BP ${sys}/${dia}. Keep up the steady pace!`;
    setAlerts((prev) => [{ id: Date.now(), time: now, text: tip, done: false }, ...prev]);
  };

  useEffect(() => {
    const timer = setInterval(runCheck, 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 pb-10 font-sans">
      <div className="flex items-center justify-between mb-6 pt-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">HealthPulse AI</h1>
          <p className="text-xs text-emerald-400">Galaxy S24 Ultra • Watch 8 • Synced {lastCheck}</p>
        </div>
        <button
          onClick={runCheck}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-3 py-2 rounded-full active:scale-95 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Check Now
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-rose-400 text-xs mb-2"><Heart className="w-4 h-4" /> Heart Rate</div>
          <div className="text-2xl font-bold">{vitals.hr} <span className="text-xs font-normal text-slate-400">bpm</span></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-sky-400 text-xs mb-2"><Activity className="w-4 h-4" /> Blood Pressure</div>
          <div className="text-2xl font-bold">{vitals.bp} <span className="text-xs font-normal text-slate-400">mmHg</span></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-amber-400 text-xs mb-2"><Brain className="w-4 h-4" /> Stress</div>
          <div className="text-2xl font-bold">{vitals.stress}<span className="text-xs font-normal text-slate-400">%</span></div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-cyan-400 text-xs mb-2"><Droplets className="w-4 h-4" /> SpO2</div>
          <div className="text-2xl font-bold">{vitals.spo2}<span className="text-xs font-normal text-slate-400">%</span></div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex items-center gap-2 text-sm font-semibold mb-3">
          <Bell className="w-4 h-4 text-emerald-400" /> 30-Min AI Suggestions
        </div>
        <div className="space-y-3">
          {alerts.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
              <div>
                <div className="text-[11px] text-slate-400 mb-0.5">{a.time}</div>
                <div className={`text-sm ${a.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>{a.text}</div>
              </div>
              <button
                onClick={() => setAlerts(alerts.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)))}
                className={`mt-1 ${a.done ? 'text-emerald-400' : 'text-slate-600'}`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
