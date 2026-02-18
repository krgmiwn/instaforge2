
export enum Platform {
  INSTAGRAM = 'INSTAGRAM',
  FACEBOOK = 'FACEBOOK'
}

export enum StepStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  WAITING_FOR_USER = 'WAITING_FOR_USER'
}

export interface BrowserState {
  url: string;
  isTyping: boolean;
  activeField: string | null;
  typedValue: string;
  screen: 'LANDING' | 'SIGNUP_FORM' | 'OTP_ENTRY' | 'SUCCESS';
}

export interface AutomationLog {
  timestamp: number;
  message: string;
  type: 'info' | 'error' | 'success' | 'system';
}

export interface AutomationStep {
  id: string;
  label: string;
  status: StepStatus;
}

export interface AutomationSession {
  id: string;
  platform: Platform;
  email: string;
  status: 'active' | 'completed' | 'failed';
  currentStepIndex: number;
  steps: AutomationStep[];
  logs: AutomationLog[];
  otpRequired: boolean;
  browser: BrowserState;
}

export interface ProfileData {
  fullName: string;
  username: string;
  password?: string;
  bio?: string;
}

export interface ProfileDraft {
  username: string;
  fullName: string;
  bio: string;
  suggestedProfilePicDescription: string;
}

export interface AccountSession {
  id: string;
  email: string;
  platform: Platform;
  status: WorkflowStatus;
  profile?: ProfileDraft;
  createdAt: number;
}

export enum WorkflowStatus {
  IDLE = 'IDLE',
  INITIALIZING = 'INITIALIZING',
  AI_OPTIMIZING = 'AI_OPTIMIZING',
  PENDING_OTP = 'PENDING_OTP',
  FETCHING_OTP = 'FETCHING_OTP',
  PROCESSING_OTP = 'PROCESSING_OTP',
  COMPLETING = 'COMPLETING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED'
}

export interface SocialProvider {
  platform: Platform;
  name: string;
  description: string;
  icon: string;
}

export interface ServiceConfig {
  providerType: 'MAILGUN' | 'SENDGRID' | 'CUSTOM';
  emailApiKey?: string;
  emailDomain?: string;
}
