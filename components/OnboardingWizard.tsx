
import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon, 
  EnvelopeIcon, 
  FingerPrintIcon, 
  SparklesIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/solid';
import { Platform, WorkflowStatus, AccountSession, SocialProvider, ProfileDraft, ServiceConfig } from '../types';
import { generateProfileOptimization } from '../services/geminiService';
import { AutomationEngine } from '../services/automationService';

interface Props {
  onClose: () => void;
  onComplete: (session: AccountSession) => void;
  providers: SocialProvider[];
  serviceConfig: ServiceConfig;
}

const OnboardingWizard: React.FC<Props> = ({ onClose, onComplete, providers, serviceConfig }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [platform, setPlatform] = useState<Platform>(Platform.INSTAGRAM);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<WorkflowStatus>(WorkflowStatus.IDLE);
  const [profile, setProfile] = useState<ProfileDraft | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const startProvisioning = async () => {
    if (!email) return;
    setLoading(true);
    setStatus(WorkflowStatus.INITIALIZING);
    setErrorMessage('');
    
    try {
      const sid = await AutomationEngine.initiateSignup(email, platform);
      setSessionId(sid);
      
      setStatus(WorkflowStatus.AI_OPTIMIZING);
      const optimizedProfile = await generateProfileOptimization(email, platform);
      setProfile(optimizedProfile);
      
      setStatus(WorkflowStatus.PENDING_OTP);
      setStep(3);
    } catch (error: any) {
      setErrorMessage(error.message || 'Signup initialization failed');
      setStatus(WorkflowStatus.FAILED);
    } finally {
      setLoading(false);
    }
  };

  const autoFetchOtp = async () => {
    if (!serviceConfig.emailApiKey) {
      setErrorMessage("Service API Key not configured. Please enter OTP manually.");
      return;
    }
    setLoading(true);
    setStatus(WorkflowStatus.FETCHING_OTP);
    
    const fetchedOtp = await AutomationEngine.fetchOtpFromProvider(serviceConfig, email);
    if (fetchedOtp) {
      setOtp(fetchedOtp);
    } else {
      setErrorMessage("No OTP found in mailbox yet. Please try again or enter manually.");
    }
    setStatus(WorkflowStatus.PENDING_OTP);
    setLoading(false);
  };

  const handleOtpSubmission = async () => {
    if (otp.length < 4) return;
    setLoading(true);
    setStatus(WorkflowStatus.PROCESSING_OTP);
    setErrorMessage('');

    try {
      await AutomationEngine.submitOtp(sessionId, otp);
      setStatus(WorkflowStatus.COMPLETING);
      setStep(4);
      await AutomationEngine.finalizeSetup(sessionId, profile);
      setStatus(WorkflowStatus.SUCCESS);
      setStep(5);
    } catch (error: any) {
      setErrorMessage(error.message || 'OTP validation failed');
      setStatus(WorkflowStatus.PENDING_OTP);
    } finally {
      setLoading(false);
    }
  };

  const finish = () => {
    onComplete({
      id: sessionId || Math.random().toString(36).substr(2, 9),
      email,
      platform,
      status: WorkflowStatus.SUCCESS,
      profile: profile || undefined,
      createdAt: Date.now()
    });
  };

  return (
    <div className="flex flex-col h-full max-h-[90vh]">
      <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {step === 1 && "Select Provider"}
            {step === 2 && "Target Configuration"}
            {step === 3 && "Verification Required"}
            {step === 4 && "Applying Optimization"}
            {step === 5 && "Provisioning Complete"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {step < 5 ? `Step ${step} of 4 — Automated Pipeline` : "Finalized"}
          </p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
          <XMarkIcon className="w-6 h-6 text-slate-400" />
        </button>
      </div>

      <div className="p-8 flex-1 overflow-y-auto">
        {errorMessage && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-sm flex items-start gap-3">
            <XMarkIcon className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 gap-4">
            {providers.map(p => (
              <button
                key={p.platform}
                onClick={() => { setPlatform(p.platform); setStep(2); }}
                className="p-6 border-2 border-slate-100 rounded-2xl text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/10 group"
              >
                <div className="flex items-center space-x-4">
                  <span className="text-4xl group-hover:scale-110 transition-transform">{p.icon}</span>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{p.name}</h3>
                    <p className="text-slate-500 text-sm">{p.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700">Target Email Address</label>
              <div className="relative">
                <EnvelopeIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="w-full pl-11 pr-4 py-3 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>
            
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex gap-3">
              <SparklesIcon className="w-5 h-5 text-indigo-500 shrink-0" />
              <p className="text-xs text-indigo-700 leading-relaxed">
                Server-side agents will initiate registration using residential proxies to ensure high deliverability and avoid security flags.
              </p>
            </div>

            <button 
              disabled={!email || loading}
              onClick={startProvisioning}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-indigo-700 transition-colors shadow-lg"
            >
              {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : "Initiate Provisioning Session"}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FingerPrintIcon className="w-10 h-10 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Verification Code Required</h3>
              <p className="text-sm text-slate-500">Wait for the OTP sent to <span className="text-indigo-600 font-semibold">{email}</span></p>
            </div>

            <div className="flex flex-col items-center gap-4">
              <input 
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-64 text-center text-3xl font-bold tracking-[0.5em] py-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="••••••"
              />
              
              <button 
                onClick={autoFetchOtp}
                disabled={loading}
                className="text-indigo-600 text-sm font-semibold flex items-center gap-2 hover:text-indigo-800 transition-colors"
              >
                {status === WorkflowStatus.FETCHING_OTP ? <ArrowPathIcon className="w-4 h-4 animate-spin" /> : <MagnifyingGlassIcon className="w-4 h-4" />}
                Check mailbox via API
              </button>
            </div>

            <button 
              disabled={otp.length < 4 || loading}
              onClick={handleOtpSubmission}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : "Verify and Finalize Account"}
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3 mb-6">
              <CheckCircleIcon className="w-6 h-6 text-emerald-500" />
              <span className="text-emerald-700 font-medium">Verification Successful. Provisioning...</span>
            </div>

            {profile && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assigned Identity</span>
                  <p className="text-lg font-mono font-bold text-indigo-600">@{profile.username}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Optimized Bio</span>
                  <p className="text-slate-700 text-sm italic">"{profile.bio}"</p>
                </div>
              </div>
            )}
            
            <div className="flex items-center justify-center p-8">
               <ArrowPathIcon className="w-10 h-10 text-indigo-400 animate-spin" />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="text-center space-y-6 py-10">
            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto scale-110 animate-pulse">
              <CheckCircleIcon className="w-16 h-16 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Provisioning Complete</h3>
              <p className="text-slate-500 max-w-sm mx-auto mt-2">
                The {platform} account for <span className="text-slate-800 font-semibold">{email}</span> has been successfully established and optimized.
              </p>
            </div>
            <button 
              onClick={finish}
              className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold hover:bg-slate-900 transition-all shadow-xl"
            >
              Continue to Dashboard
            </button>
          </div>
        )}
      </div>

      <div className="h-1.5 w-full bg-slate-100 relative overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-full bg-indigo-600 transition-all duration-700 ease-in-out"
          style={{ width: `${(step / 5) * 100}%` }}
        ></div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
