
import React, { useState, useEffect, useRef } from 'react';
import { 
  RocketLaunchIcon, 
  CommandLineIcon, 
  PlusIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  InboxIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';
import { Platform, AutomationSession, StepStatus } from './types';
import { AutomationEngine } from './services/automationService';
import VirtualBrowser from './components/VirtualBrowser';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<AutomationSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [targetPlatform, setTargetPlatform] = useState<Platform>(Platform.INSTAGRAM);
  const [otpInput, setOtpInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const activeSession = sessions.find(s => s.id === activeSessionId);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeSession?.logs) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeSession?.logs]);

  const startNewAutomation = async () => {
    if (!newEmail) return;
    setIsProcessing(true);
    try {
      const session = await AutomationEngine.createSession(newEmail, targetPlatform);
      setSessions(prev => [session, ...prev]);
      setActiveSessionId(session.id);
      setNewEmail('');
      runNextSteps(session.id, session);
    } catch (error) {
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const runNextSteps = async (id: string, initialSession: AutomationSession) => {
    let currentSession = initialSession;
    while (true) {
      const updated = await AutomationEngine.runStep(currentSession, currentSession.currentStepIndex);
      setSessions(prev => prev.map(s => s.id === id ? updated : s));
      currentSession = updated;
      
      if (updated.steps[updated.currentStepIndex - 1]?.status === StepStatus.WAITING_FOR_USER) break;
      if (updated.currentStepIndex >= updated.steps.length) {
        setSessions(prev => prev.map(s => s.id === id ? { ...s, status: 'completed' } : s));
        break;
      }
    }
  };

  const submitOtp = async () => {
    if (!activeSession || !otpInput) return;
    setIsProcessing(true);
    const success = await AutomationEngine.submitOtpToSession(activeSession.id, otpInput);
    if (success) {
      const updatedSteps = [...activeSession.steps];
      const otpStepIndex = activeSession.steps.findIndex(s => s.id === 'otp');
      if (otpStepIndex !== -1) updatedSteps[otpStepIndex].status = StepStatus.COMPLETED;
      
      const nextState: AutomationSession = {
        ...activeSession,
        otpRequired: false,
        currentStepIndex: activeSession.currentStepIndex + 1,
        steps: updatedSteps,
        logs: [...activeSession.logs, { timestamp: Date.now(), message: `OTP ${otpInput} confirmed. Completing flow.`, type: 'success' }]
      };
      setSessions(prev => prev.map(s => s.id === activeSession.id ? nextState : s));
      setOtpInput('');
      runNextSteps(activeSession.id, nextState);
    }
    setIsProcessing(false);
  };

  return (
    <div className="h-screen bg-slate-950 text-slate-100 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 bg-slate-900/50">
          <div className="bg-indigo-600 p-2 rounded-lg"><RocketLaunchIcon className="w-6 h-6 text-white" /></div>
          <h1 className="text-xl font-bold tracking-tight">SocialFlow</h1>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {sessions.map(s => (
            <button key={s.id} onClick={() => setActiveSessionId(s.id)} className={`w-full p-4 rounded-xl text-left border transition-all ${activeSessionId === s.id ? 'bg-indigo-600/10 border-indigo-500/50' : 'bg-slate-800/50 border-transparent'}`}>
              <div className="font-semibold text-sm truncate">{s.email}</div>
              <div className="text-[10px] text-slate-400 mt-1 uppercase">{s.platform} • {s.status}</div>
            </button>
          ))}
          <button onClick={() => setActiveSessionId(null)} className="w-full p-4 rounded-xl border-2 border-dashed border-slate-800 text-slate-500 hover:text-indigo-400 flex items-center justify-center gap-2 mt-4"><PlusIcon className="w-5 h-5" /> New Task</button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {!activeSession ? (
          <div className="flex-1 flex items-center justify-center bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">Create Account</h2>
              <div className="space-y-4">
                <input value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="Target Email Address" className="w-full bg-slate-800 border-none rounded-xl py-4 px-5 text-white outline-none ring-2 ring-transparent focus:ring-indigo-500 transition-all" />
                <button disabled={!newEmail || isProcessing} onClick={startNewAutomation} className="w-full bg-indigo-600 py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50">
                  {isProcessing ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <RocketLaunchIcon className="w-5 h-5" />} Start Automation
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            {/* Live Viewport */}
            <div className="flex-[2] p-6 flex flex-col min-h-0 bg-slate-950">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <VideoCameraIcon className="w-5 h-5 text-rose-500 animate-pulse" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Live Browser Node</h3>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[10px] text-slate-500 font-bold uppercase">Streaming</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /><span className="text-[10px] text-slate-500 font-bold uppercase">No Headless</span></div>
                </div>
              </div>
              <VirtualBrowser state={activeSession.browser} />
            </div>

            {/* Console Pane */}
            <div className="flex-1 border-l border-slate-900 flex flex-col min-h-0 bg-slate-900/30">
              <div className="p-6 flex-1 overflow-y-auto font-mono text-xs flex flex-col space-y-1.5">
                <div className="text-slate-500 border-b border-slate-800 pb-2 mb-4 flex items-center gap-2"><CommandLineIcon className="w-4 h-4" /> Machine Output</div>
                {activeSession.logs.map((log, i) => (
                  <div key={i} className="flex gap-4"><span className="text-slate-700">{new Date(log.timestamp).toLocaleTimeString([], {hour12: false})}</span><span className={log.type === 'success' ? 'text-emerald-400' : log.type === 'system' ? 'text-indigo-400 font-bold' : 'text-slate-300'}>{log.message}</span></div>
                ))}
                <div ref={logEndRef} />
              </div>

              {/* OTP Interaction Area */}
              {activeSession.otpRequired && (
                <div className="p-6 bg-indigo-600 shadow-2xl animate-in slide-in-from-bottom-10">
                  <div className="flex items-center gap-3 mb-4"><InboxIcon className="w-6 h-6" /><h3 className="font-bold">Human Intervention Required</h3></div>
                  <p className="text-[11px] text-indigo-100 mb-4 leading-relaxed">Agent has reached the security challenge. Enter the code from your inbox to resume the automated setup.</p>
                  <div className="flex gap-2">
                    <input value={otpInput} onChange={e => setOtpInput(e.target.value.replace(/\D/g, '').slice(0,6))} placeholder="000 000" className="flex-1 bg-white/10 rounded-lg py-3 text-center text-xl font-bold tracking-widest outline-none ring-1 ring-white/20 focus:ring-white transition-all" />
                    <button onClick={submitOtp} disabled={otpInput.length < 4 || isProcessing} className="bg-white text-indigo-600 px-6 rounded-lg font-bold hover:bg-indigo-50 active:scale-95 transition-all">Submit</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
