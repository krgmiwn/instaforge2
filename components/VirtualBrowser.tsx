
import React from 'react';
import { BrowserState } from '../types';
import { GlobeAltIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

interface Props {
  state: BrowserState;
}

const VirtualBrowser: React.FC<Props> = ({ state }) => {
  return (
    <div className="flex-1 bg-slate-100 rounded-2xl border border-slate-800 flex flex-col overflow-hidden shadow-2xl">
      {/* Browser Bar */}
      <div className="h-12 bg-slate-800 px-4 flex items-center gap-4">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-rose-500" />
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
        </div>
        <div className="flex-1 bg-slate-900 rounded-md h-7 px-3 flex items-center gap-2 border border-slate-700">
          <GlobeAltIcon className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[10px] text-slate-300 font-mono truncate">{state.url}</span>
        </div>
        <ArrowPathIcon className={`w-4 h-4 text-slate-500 ${state.isTyping ? 'animate-spin' : ''}`} />
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-white relative overflow-auto flex items-center justify-center p-8">
        <div className="w-[350px] border border-slate-200 p-10 flex flex-col items-center bg-white shadow-sm rounded-sm">
          {/* Mock Instagram Branding */}
          <div className="mb-8">
            <h1 className="text-4xl font-serif italic font-bold text-slate-800">Instagram</h1>
          </div>

          {state.screen === 'SIGNUP_FORM' && (
            <div className="w-full space-y-2 animate-in fade-in zoom-in-95 duration-500">
              <h2 className="text-slate-500 font-bold text-center text-sm leading-tight mb-4">
                Sign up to see photos and videos from your friends.
              </h2>
              <button className="w-full bg-[#0095f6] text-white py-1.5 rounded-md font-bold text-sm">Log in with Facebook</button>
              <div className="flex items-center gap-4 py-2">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-[10px] text-slate-400 font-bold">OR</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>
              <input readOnly placeholder="Mobile Number or Email" className={`w-full bg-slate-50 border border-slate-200 rounded-sm p-2 text-xs outline-none ${state.activeField === 'email' ? 'border-slate-400 ring-1 ring-slate-100' : ''}`} value={state.activeField === 'email' ? state.typedValue : ''} />
              <input readOnly placeholder="Full Name" className={`w-full bg-slate-50 border border-slate-200 rounded-sm p-2 text-xs outline-none ${state.activeField === 'fullname' ? 'border-slate-400' : ''}`} value={state.activeField === 'fullname' ? state.typedValue : ''} />
              <input readOnly placeholder="Username" className="w-full bg-slate-50 border border-slate-200 rounded-sm p-2 text-xs outline-none" />
              <input readOnly placeholder="Password" type="password" className="w-full bg-slate-50 border border-slate-200 rounded-sm p-2 text-xs outline-none" />
              <button className="w-full bg-[#0095f6]/50 text-white py-1.5 rounded-md font-bold text-sm mt-4">Sign Up</button>
            </div>
          )}

          {state.screen === 'OTP_ENTRY' && (
            <div className="w-full text-center space-y-4 animate-in slide-in-from-right-10 duration-500">
              <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                <ArrowPathIcon className="w-6 h-6 text-slate-400" />
              </div>
              <h3 className="font-bold text-slate-800">Enter Confirmation Code</h3>
              <p className="text-xs text-slate-500">Enter the 6-digit code we sent to your email.</p>
              <div className="flex justify-center">
                 <input readOnly className="w-full bg-slate-50 border border-slate-200 rounded-sm p-3 text-center text-lg tracking-[0.5em]" placeholder="000 000" />
              </div>
              <button className="w-full bg-[#0095f6] text-white py-1.5 rounded-md font-bold text-sm">Confirm</button>
            </div>
          )}

          {state.screen === 'SUCCESS' && (
            <div className="text-center space-y-4 py-8 animate-in zoom-in-110 duration-700">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h2 className="text-xl font-bold">Welcome to Instagram</h2>
              <p className="text-xs text-slate-500">Your account has been successfully created by SocialFlow.</p>
            </div>
          )}

          {state.screen === 'LANDING' && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-800" />
               <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Awaiting Page Load...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VirtualBrowser;
