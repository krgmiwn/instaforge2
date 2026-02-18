
import React, { useState } from 'react';
import { KeyIcon, GlobeAltIcon, ServerStackIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { ServiceConfig } from '../types';

interface Props {
  config: ServiceConfig;
  onSave: (config: ServiceConfig) => void;
  onClose: () => void;
}

const SettingsPanel: React.FC<Props> = ({ config, onSave, onClose }) => {
  const [localConfig, setLocalConfig] = useState<ServiceConfig>(config);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">API Configuration</h2>
          <p className="text-sm text-slate-500">Connect to real-world communication providers.</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <XMarkIcon className="w-6 h-6 text-slate-400" />
        </button>
      </div>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Provider Type</label>
          <div className="grid grid-cols-3 gap-3">
            {(['MAILGUN', 'SENDGRID', 'CUSTOM'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setLocalConfig({ ...localConfig, providerType: type })}
                className={`py-2 px-4 rounded-xl text-sm font-medium border-2 transition-all ${
                  localConfig.providerType === type 
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                  : 'border-slate-100 text-slate-500 hover:border-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">API Key / Secret</label>
          <div className="relative">
            <KeyIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              value={localConfig.emailApiKey || ''}
              onChange={(e) => setLocalConfig({ ...localConfig, emailApiKey: e.target.value })}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Enter your service API key"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">Service Domain / Base URL</label>
          <div className="relative">
            <GlobeAltIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localConfig.emailDomain || ''}
              onChange={(e) => setLocalConfig({ ...localConfig, emailDomain: e.target.value })}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="e.g. mg.yourdomain.com"
            />
          </div>
        </div>

        <div className="pt-4">
          <button
            onClick={() => onSave(localConfig)}
            className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-shadow shadow-lg"
          >
            <ServerStackIcon className="w-5 h-5" />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
