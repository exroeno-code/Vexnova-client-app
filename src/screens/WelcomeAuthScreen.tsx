import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import { VEXNOVA_ASSETS } from '../data/sampleData';
import { VexnovaLogoMark } from '../components/VexnovaUI';

type AuthStep = 'welcome' | 'email_entry' | 'email_sent';

interface WelcomeAuthScreenProps {
  onAuthenticated: (email?: string) => void;
}

export function WelcomeAuthScreen({ onAuthenticated }: WelcomeAuthScreenProps) {
  const [step, setStep] = useState<AuthStep>('welcome');
  const [email, setEmail] = useState('');
  const [loadingMethod, setLoadingMethod] = useState<'google' | 'email' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [heroFailed, setHeroFailed] = useState(false);

  const handleGoogleSignIn = () => {
    setErrorMessage(null);
    setLoadingMethod('google');
    window.setTimeout(() => {
      setLoadingMethod(null);
      onAuthenticated();
    }, 850);
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMessage('Enter a valid work email address to receive your sign-in link.');
      return;
    }
    setErrorMessage(null);
    setLoadingMethod('email');
    window.setTimeout(() => {
      setLoadingMethod(null);
      setStep('email_sent');
    }, 850);
  };

  const handleSimulateError = () => {
    setErrorMessage(
      'Sign-in service could not be reached in preview mode. Use the retry option or continue with sample access.'
    );
  };

  return (
    <div className="relative flex flex-col min-h-full bg-[#050505] text-[#FFFFFF] overflow-hidden">
      {/* Architectural backdrop */}
      {!heroFailed && (
        <img
          src={VEXNOVA_ASSETS.welcomeHero}
          alt="VEXNOVA LABS architectural obsidian glass facade"
          referrerPolicy="no-referrer"
          onError={() => setHeroFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-top opacity-75 pointer-events-none select-none"
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,5,5,0.42) 0%, rgba(5,5,5,0.68) 46%, rgba(5,5,5,0.96) 72%, #050505 100%)',
        }}
      />

      {/* Top Brand Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-8 pb-4">
        <div className="flex items-center gap-2.5">
          <VexnovaLogoMark size={30} />
          <span className="font-display text-[15px] font-semibold tracking-[0.04em] text-[#FFFFFF] whitespace-nowrap">
            VEXNOVA LABS
          </span>
        </div>
        {step !== 'welcome' && (
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setStep('welcome');
            }}
            className="min-h-[44px] px-2 flex items-center gap-1.5 text-xs font-medium text-[#D6D1C4] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-end px-6 pb-8 pt-24">
        {step === 'welcome' && (
          <div className="animate-vex-fade">
            <p className="text-xs font-medium text-[#F0D57A] mb-2 tracking-[0.02em]">
              VEXNOVA CLIENT · Kenya · Founder-led
            </p>
            <h1 className="font-display text-[28px] leading-[1.18] font-semibold text-[#FFFFFF] tracking-[-0.02em] mb-2.5">
              Your business.
              <br />
              Your projects.
              <br />
              One place.
            </h1>
            <p className="text-xs font-medium text-[#E4E2DC] mb-2">
              Useful ideas. Real-world progress.
            </p>
            <p className="text-[13.5px] leading-[1.55] text-[#A8A294] mb-8 max-w-[32ch]">
              Access VEXNOVA LABS divisions, track active delivery milestones, submit requests, and collaborate directly with your team.
            </p>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3.5 flex items-start gap-2.5 text-xs text-[#FCA5A5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loadingMethod !== null}
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#FFFFFF] text-[#050505] font-medium text-[14px] flex items-center justify-center gap-2.5 hover:bg-[#E4E2DC] active:scale-[0.99] transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
              >
                {loadingMethod === 'google' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setStep('email_entry');
                }}
                disabled={loadingMethod !== null}
                className="w-full min-h-[48px] px-5 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] font-medium text-[14px] flex items-center justify-center gap-2.5 hover:bg-[#1C1C1A] hover:border-[#D4AF37]/40 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
              >
                <Mail className="w-4 h-4 text-[#F0D57A]" />
                <span>Sign in with email link</span>
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between text-[11px] text-[#9E9788]">
              <span>Sample preview · Auth simulated</span>
              <button
                type="button"
                onClick={handleSimulateError}
                className="min-h-[44px] px-2 text-[#A8A294] hover:text-[#F0D57A] underline underline-offset-2 cursor-pointer"
              >
                Test error state
              </button>
            </div>
          </div>
        )}

        {step === 'email_entry' && (
          <form onSubmit={handleEmailSubmit} className="animate-vex-fade">
            <h1 className="font-display text-[24px] leading-[1.2] font-semibold text-[#FFFFFF] mb-2">
              Passwordless sign-in
            </h1>
            <p className="text-[13px] leading-relaxed text-[#A8A294] mb-6">
              Enter your registered email address. We will send a single-use verification link via Supabase Auth in production.
            </p>

            <label
              htmlFor="vex-email-input"
              className="block text-xs font-medium text-[#D6D1C4] mb-2"
            >
              Work email address
            </label>
            <input
              id="vex-email-input"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="name@company.com"
              autoComplete="email"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#141414] border border-[#2B2820] text-[#FFFFFF] placeholder-[#7A7568] text-[14px] focus:outline-none focus:border-[#D4AF37] transition-colors mb-3"
            />

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-[#F87171]/10 border border-[#F87171]/25 p-3 flex items-start gap-2 text-xs text-[#FCA5A5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F87171]" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loadingMethod === 'email'}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#D4AF37] text-[#050505] font-medium text-[14px] flex items-center justify-center gap-2 hover:bg-[#B8962E] active:scale-[0.99] transition-all disabled:opacity-70 cursor-pointer whitespace-nowrap"
            >
              {loadingMethod === 'email' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending link...</span>
                </>
              ) : (
                <>
                  <span>Send sign-in link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {step === 'email_sent' && (
          <div className="animate-vex-fade">
            <div className="w-12 h-12 rounded-2xl bg-[#34D399]/12 border border-[#34D399]/25 flex items-center justify-center text-[#34D399] mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="font-display text-[24px] leading-[1.2] font-semibold text-[#FFFFFF] mb-2">
              Check your inbox
            </h1>
            <p className="text-[13px] leading-relaxed text-[#A8A294] mb-6">
              In production, a secure sign-in link would be dispatched to{' '}
              <span className="text-[#FFFFFF] font-medium">{email.trim()}</span>. Continue below to open the Milestone 1 sample workspace.
            </p>
            <button
              type="button"
              onClick={() => onAuthenticated(email.trim())}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#D4AF37] text-[#050505] font-medium text-[14px] flex items-center justify-center gap-2 hover:bg-[#B8962E] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Open client dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
