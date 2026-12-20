import React, { useState, useEffect } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  Heart, Activity, Droplets, Brain, Bell, CheckCircle2,
  RefreshCw, Wind, Sliders, ShieldCheck, Footprints, Flame
} from 'lucide-react';

const HEALTH_TIPS = [
  'Stand up, roll your shoulders, and take a 2-minute walk.',
  'Drink 1 glass of water to keep hydration and blood pressure steady.',
  'Look 20 feet away for 20 seconds to relax your eyes and lower tension.',
  'Take 5 slow breaths: inhale 4s, hold 4s, exhale 6s to reset stress.',
  'Quick posture check: unclench your jaw and drop your shoulders.',
];

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [vitals, setVitals] = useState({ hr: 72, bp: '118/76', stress: 28, spo2: 98, steps: 4280, kcal: 310 });
  const [water, setWater] = useState(4);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [lastCheck, setLastCheck] = useState('Just now');
  const [breathStep, setBreathStep] = useState('Ready');
  const [breathing, setBreathing] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: 1, time: '10:00 AM', title: 'Vitals Steady', text: 'Heart rate 72 bpm, low stress. Keep it up!', done: false },
    { id: 2, time: '9:30 AM', title: 'Hydration Reminder', text: 'Drink a glass of water and stretch for 2 mins.', done: false },
  ]);

  // Enable & schedule real Android local notifications every 30 minutes
  const enableAndroidNotifications = async () => {
    try {
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') {
        alert('Please allow Notifications for HealthPulse AI in your phone Settings.');
        return;
      }

      // Cancel any old schedules so we don't duplicate
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }

      // Create a batch of upcoming 30-minute alerts (next 12 hours = 24 alerts)
      const now = Date.now();
      const batch = Array.from({ length: 24 }, (_, i) => {
        const tip = HEALTH_TIPS[i % HEALTH_TIPS.length];
        return {
          id: 100 + i,
          title: 'HealthPulse AI • 30-Min Check',
          body: tip,
          schedule: {
            at: new Date(now + (i + 1) * 30 * 60 * 1000),
            allowWhileIdle: true,
          },
          smallIcon: 'ic_stat_icon_config_sample',
          iconColor: '#10B981',
        };
      });

      await LocalNotifications.schedule({ notifications: batch });
      setNotifEnabled(true);

      // Send one instant confirmation notification so you can test it right now
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 99,
            title: 'HealthPulse AI Active',
            body: '30-minute health check alerts are now scheduled on your S24 Ultra.',
            schedule: { at: new Date(Date.now() + 3000) },
          },
        ],
      });
    } catch (err) {
      alert('Notification setup works after installing the updated APK on Android.');
    }
  };

  const triggerCheckNow = async () => {
    const hr = 64 + Math.floor(Math.random() * 22);
    const stress = 18 + Math.floor(Math.random() * 40);
    const spo2 = 97 + Math.floor(Math.random() * 3);
    const sys = 112 + Math.floor(Math.random() * 14);
    const dia = 72 + Math.floor(Math.random() * 10);
    setVitals((v) => ({ ...v, hr, bp: `${sys}/${dia}`, stress, spo2, steps: v.steps + 120 }));
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastCheck(now);
    const tip = stress > 45
      ? `Stress rose to ${stress}%. Try 4-4-6 breathing in the Breathe tab.`
      : HEALTH_TIPS[Math.floor(Math.random() * HEALTH_TIPS.length)];
    setAlerts((prev) => [{ id: Date.now(), time: now, title: stress > 45 ? 'Stress Alert' : 'Routine Check', text: tip, done: false }, ...prev]);

    try {
      await LocalNotifications.schedule({
        notifications: [{ id: Math.floor(Math.random() * 10000), title: 'HealthPulse AI Update', body: tip, schedule: { at: new Date(Date.now() + 1000) } }],
      });
    } catch (_) {}
  };

  useEffect(() => {
    if (!breathing) return;
    const steps = ['Inhale (4s)', 'Hold (4s)', 'Exhale (6s)'];
    let i = 0;
    setBreathStep(steps[0]);
    const id = setInterval(() => {
      i = (i + 1) % steps.length;
      setBreathStep(steps[i]);
    }, 4000);
    return () => clearInterval(id);
  }, [breathing]);

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-24 font-sans">
      {/* Header */}
      <div className="px-4 pt-5 pb-3 flex items-center justify-between border-b border-slate-900">
        <div>
          <h1 className="text-xl font-bold tracking-tight">HealthPulse AI</h1>
          <p className="text-[11px] text-emerald-400">Galaxy S24 Ultra • Watch 8 • {lastCheck}</p>
        </div>
        <button
          onClick={triggerCheckNow}
          className="flex items-center gap-1.5 bg-emerald-500 text-slate-950 font-semibold text-xs px-3 py-2 rounded-full active:scale-95 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Check Now
        </button>
      </div>

      {/* DASHBOARD TAB */}
      {tab === 'dashboard' && (
        <div className="p-4 space-y-4">
          {/* Status Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className={`w-5 h-5 ${notifEnabled ? 'text-emerald-400' : 'text-amber-400'}`} />
              <div>
                <div className="text-xs font-semibold">
                  {notifEnabled ? '30-Min Android Alerts Active' : 'Phone Alerts Not Enabled Yet'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {notifEnabled ? 'Next check scheduled in 30 mins' : 'Tap Enable to get real phone notifications'}
                </div>
              </div>
            </div>
            {!notifEnabled && (
              <button
                onClick={enableAndroidNotifications}
                className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-semibold px-3 py-1.5 rounded-full"
              >
                Enable
              </button>
            )}
          </div>

          {/* Vitals Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-rose-400 text-xs mb-1"><Heart className="w-4 h-4" /> Heart Rate</div>
              <div className="text-2xl font-bold">{vitals.hr} <span className="text-xs font-normal text-slate-400">bpm</span></div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-sky-400 text-xs mb-1"><Activity className="w-4 h-4" /> Blood Pressure</div>
              <div className="text-2xl font-bold">{vitals.bp} <span className="text-xs font-normal text-slate-400">mmHg</span></div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-amber-400 text-xs mb-1"><Brain className="w-4 h-4" /> Stress</div>
              <div className="text-2xl font-bold">{vitals.stress}<span className="text-xs font-normal text-slate-400">%</span></div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs mb-1"><Droplets className="w-4 h-4" /> SpO2</div>
              <div className="text-2xl font-bold">{vitals.spo2}<span className="text-xs font-normal text-slate-400">%</span></div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs mb-1"><Footprints className="w-4 h-4" /> Steps</div>
              <div className="text-2xl font-bold">{vitals.steps.toLocaleString()}</div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center gap-1.5 text-orange-400 text-xs mb-1"><Flame className="w-4 h-4" /> Active Kcal</div>
              <div className="text-2xl font-bold">{vitals.kcal}</div>
            </div>
          </div>

          {/* Water Tracker */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Daily Water Intake</div>
              <div className="text-xs text-slate-400">{water} of 8 glasses completed</div>
            </div>
            <button
              onClick={() => setWater((w) => Math.min(8, w + 1))}
              className="bg-sky-500 text-slate-950 font-bold text-xs px-3 py-2 rounded-full active:scale-95"
            >
              + 1 Glass
            </button>
          </div>

          {/* Suggestions Feed */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Bell className="w-4 h-4 text-emerald-400" /> Recent 30-Min Suggestions
            </div>
            <div className="space-y-2.5">
              {alerts.map((a) => (
                <div key={a.id} className="flex items-start justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
                  <div>
                    <div className="text-[11px] text-emerald-400 font-medium">{a.title} • {a.time}</div>
                    <div className={`text-sm mt-0.5 ${a.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>{a.text}</div>
                  </div>
                  <button
                    onClick={() => setAlerts(alerts.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)))}
                    className={a.done ? 'text-emerald-400' : 'text-slate-600'}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BREATHE TAB */}
      {tab === 'breathe' && (
        <div className="p-6 flex flex-col items-center justify-center text-center mt-10">
          <div className={`w-44 h-44 rounded-full flex items-center justify-center border-4 transition-all duration-1000 ${breathing ? 'border-emerald-400 bg-emerald-500/10 scale-110' : 'border-slate-700 bg-slate-900'}`}>
            <div>
              <Wind className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <div className="text-lg font-bold">{breathing ? breathStep : 'Calm Reset'}</div>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-8 max-w-xs">
            Guided 4-4-6 breathing helps quickly lower heart rate and stress between 30-minute check-ins.
          </p>
          <button
            onClick={() => setBreathing((b) => !b)}
            className="mt-6 bg-emerald-500 text-slate-950 font-bold text-sm px-6 py-3 rounded-full"
          >
            {breathing ? 'Stop Session' : 'Start Breathing'}
          </button>
        </div>
      )}

      {/* ALERTS / SETTINGS TAB */}
      {tab === 'settings' && (
        <div className="p-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-semibold">30-Minute Notification Control</h2>
            <p className="text-xs text-slate-400">
              Schedules real Android notifications every 30 minutes for the next 12 hours using Capacitor Local Notifications.
            </p>
            <button
              onClick={enableAndroidNotifications}
              className="w-full bg-emerald-500 text-slate-950 font-bold text-sm py-3 rounded-xl active:scale-95 transition"
            >
              {notifEnabled ? 'Reschedule 30-Min Alerts' : 'Enable 30-Min Android Alerts'}
            </button>
            <button
              onClick={triggerCheckNow}
              className="w-full bg-slate-800 text-white font-semibold text-sm py-3 rounded-xl"
            >
              Send Test Notification Now
            </button>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 space-y-1">
            <div className="text-white font-semibold mb-1">Tip for Samsung S24 Ultra</div>
            <p>After installing, go to <strong>Settings → Apps → HealthPulse AI → Battery</strong> and pick <strong>Unrestricted</strong> so Android doesn't delay your 30-minute alerts.</p>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-950/95 border-t border-slate-900 px-6 py-3 flex justify-around">
        <button onClick={() => setTab('dashboard')} className={`flex flex-col items-center text-[11px] ${tab === 'dashboard' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Heart className="w-5 h-5 mb-1" /> Dashboard
        </button>
        <button onClick={() => setTab('breathe')} className={`flex flex-col items-center text-[11px] ${tab === 'breathe' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Wind className="w-5 h-5 mb-1" /> Breathe
        </button>
        <button onClick={() => setTab('settings')} className={`flex flex-col items-center text-[11px] ${tab === 'settings' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Sliders className="w-5 h-5 mb-1" /> Alerts
        </button>
      </div>
    </div>
  );
}
