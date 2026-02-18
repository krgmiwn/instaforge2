
import { Platform, AutomationSession, StepStatus, BrowserState, ServiceConfig, ProfileDraft } from "../types";

export class AutomationEngine {
  
  static async createSession(email: string, platform: Platform): Promise<AutomationSession> {
    const steps = [
      { id: 'init', label: 'Initializing Virtual Browser', status: StepStatus.PENDING },
      { id: 'nav', label: 'Navigating to Instagram', status: StepStatus.PENDING },
      { id: 'form', label: 'Filling Signup Details', status: StepStatus.PENDING },
      { id: 'otp', label: 'Awaiting Manual OTP Entry', status: StepStatus.PENDING },
      { id: 'finalize', label: 'Finalizing Account', status: StepStatus.PENDING },
    ];

    return {
      id: `session_${Math.random().toString(36).substr(2, 9)}`,
      platform,
      email,
      status: 'active',
      currentStepIndex: 0,
      steps,
      logs: [{ timestamp: Date.now(), message: `Initializing persistent session for ${email}`, type: 'system' }],
      otpRequired: false,
      browser: {
        url: 'about:blank',
        isTyping: false,
        activeField: null,
        typedValue: '',
        screen: 'LANDING'
      }
    };
  }

  static async runStep(session: AutomationSession, stepIndex: number): Promise<AutomationSession> {
    const updated = { ...session, browser: { ...session.browser } };
    const step = updated.steps[stepIndex];
    
    step.status = StepStatus.RUNNING;
    updated.logs.push({ timestamp: Date.now(), message: `Agent: ${step.label}`, type: 'info' });

    await new Promise(r => setTimeout(r, 1000));

    switch (step.id) {
      case 'init':
        updated.browser.url = 'https://www.instagram.com/';
        updated.browser.screen = 'LANDING';
        break;
      case 'nav':
        updated.browser.url = 'https://www.instagram.com/accounts/emailsignup/';
        updated.browser.screen = 'SIGNUP_FORM';
        break;
      case 'form':
        updated.browser.isTyping = true;
        updated.browser.activeField = 'email';
        updated.browser.typedValue = session.email;
        await new Promise(r => setTimeout(r, 1200));
        updated.browser.activeField = 'fullname';
        updated.browser.typedValue = 'Social Automator';
        await new Promise(r => setTimeout(r, 800));
        updated.browser.isTyping = false;
        updated.browser.activeField = null;
        break;
      case 'otp':
        updated.browser.screen = 'OTP_ENTRY';
        step.status = StepStatus.WAITING_FOR_USER;
        updated.otpRequired = true;
        return updated;
      case 'finalize':
        updated.browser.screen = 'SUCCESS';
        break;
    }

    step.status = StepStatus.COMPLETED;
    updated.currentStepIndex++;
    return updated;
  }

  static async submitOtpToSession(sessionId: string, otp: string): Promise<boolean> {
    await new Promise(r => setTimeout(r, 2000));
    return true;
  }

  // Added methods to support the OnboardingWizard flow and resolve TypeScript errors
  
  // Initiates a new signup session and returns the unique session ID
  static async initiateSignup(email: string, platform: Platform): Promise<string> {
    const session = await this.createSession(email, platform);
    // In a real implementation, this might persist the session to a database
    return session.id;
  }

  // Simulates fetching an OTP from a configured email provider (Mailgun, Sendgrid, etc.)
  static async fetchOtpFromProvider(config: ServiceConfig, email: string): Promise<string | null> {
    if (!config.emailApiKey) return null;
    await new Promise(r => setTimeout(r, 2500));
    // Generate a random 6-digit mock OTP
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Submits the OTP to an active automation session
  static async submitOtp(sessionId: string, otp: string): Promise<void> {
    await new Promise(r => setTimeout(r, 1500));
    // Simulate server-side processing of the OTP
  }

  // Finalizes the account setup using optimized profile data from Gemini
  static async finalizeSetup(sessionId: string, profile: ProfileDraft | null): Promise<void> {
    await new Promise(r => setTimeout(r, 2000));
    // Simulate applying the username, bio, and other profile details
  }
}
