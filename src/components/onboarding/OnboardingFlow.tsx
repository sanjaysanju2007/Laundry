import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { OnboardingStep, PartnerAccount } from '../../types/rinsely';
import {
  formatMobileDisplay,
  generateOtp,
  validateIndianMobile,
} from '../../utils/authCrypto';
import { PartnerAuthFlow } from '../partner/PartnerAuthFlow';
import { FreshWeatherEffect } from '../ui/FreshWeatherEffect';
import { RinselyLogo, StatusBadge } from '../ui/GlassPrimitives';

interface OnboardingFlowProps {
  step: OnboardingStep;
  onStepChange: (step: OnboardingStep) => void;
  onCustomerComplete: (userName: string, mobile?: string) => void;
  partnerAccounts: PartnerAccount[];
  onRegisterPartner: (account: PartnerAccount) => void;
  onPartnerAuthenticated: (account: PartnerAccount) => void;
  onOpenAdminReview: () => void;
  onToast: (msg: string) => void;
  reducedMotion?: boolean;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  step,
  onStepChange,
  onCustomerComplete,
  partnerAccounts,
  onRegisterPartner,
  onPartnerAuthenticated,
  onOpenAdminReview,
  onToast,
  reducedMotion = false,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [nameInput, setNameInput] = useState('Aarav Kapoor');
  const [phoneInput, setPhoneInput] = useState('9845022190');
  const [otpSent, setOtpSent] = useState(false);
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  if (step === 'partner-auth') {
    return (
      <PartnerAuthFlow
        partnerAccounts={partnerAccounts}
        onRegisterPartner={onRegisterPartner}
        onPartnerAuthenticated={onPartnerAuthenticated}
        onBackToCustomerLogin={() => onStepChange('auth')}
        onOpenAdminReview={onOpenAdminReview}
        onToast={onToast}
        reducedMotion={reducedMotion}
      />
    );
  }

  if (step === 'welcome') {
    return (
      <div
        className="rns-scroll-area rns-animate-in"
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '22px 20px 28px',
          minHeight: '100%',
        }}
      >
        <FreshWeatherEffect variant="hero" reducedMotion={reducedMotion} />

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <RinselyLogo size="md" />
          <StatusBadge variant="verified" label="Fresh Care" />
        </div>

        <div style={{ position: 'relative', zIndex: 1, margin: '18px 0' }}>
          <div
            className="rns-media-clip"
            style={{
              position: 'relative',
              borderRadius: 30,
              minHeight: 240,
              height: 'clamp(220px, 34dvh, 310px)',
              boxShadow: '0 24px 50px -16px rgba(18, 91, 206, 0.25)',
              border: '1.5px solid rgba(255, 255, 255, 0.95)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 14,
              gap: 12,
            }}
          >
            <img
              src="/images/hero-lifestyle.jpg"
              alt="Freshly folded colorful linen and cotton towels"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                display: 'block',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(247,248,252,0.05) 35%, rgba(23,45,59,0.52) 100%)',
                pointerEvents: 'none',
              }}
            />

            <div
              className="rns-glass-strong rns-float-slow"
              style={{
                position: 'relative',
                zIndex: 1,
                alignSelf: 'flex-start',
                padding: '7px 12px',
                borderRadius: 99,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11.5,
                fontWeight: 600,
                color: 'var(--ink-graphite)',
              }}
            >
              <MapPin size={13} color="#125BCE" />
              <span>Indiranagar, Bengaluru • 12 ateliers nearby</span>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span
                className="rns-glass-strong"
                style={{
                  padding: '6px 11px',
                  borderRadius: 99,
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--ink-graphite)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <Sparkles size={12} color="#125BCE" /> Fabric-Safe Care
              </span>
              <span
                className="rns-glass-strong"
                style={{
                  padding: '6px 11px',
                  borderRadius: 99,
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--ink-graphite)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <ShieldCheck size={12} color="#16B8A6" /> Live 10-Stage Tracking
              </span>
            </div>
          </div>

          <div
            className="rns-glass-prismatic"
            style={{
              marginTop: 18,
              padding: '20px 20px 22px',
              borderRadius: 26,
            }}
          >
            <div className="rns-type-label" style={{ color: 'var(--ocean-blue)', fontWeight: 600, marginBottom: 8 }}>
              Laundry, effortlessly.
            </div>
            <h1 className="rns-type-hero" style={{ fontSize: 'clamp(30px, 4vw, 38px)' }}>
              Fresh clothes.
              <br />
              More free time.
            </h1>
            <p className="rns-type-body" style={{ fontSize: 14.5, marginTop: 10 }}>
              Your favorite local laundry, just a few taps away.
            </p>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="rns-btn rns-btn-primary"
            style={{ width: '100%', minHeight: 48, fontSize: 15 }}
            onClick={() => onStepChange('auth')}
          >
            <span>Get started</span>
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="rns-btn rns-btn-glass"
            style={{ width: '100%' }}
            onClick={() => onCustomerComplete('Aarav Kapoor', '9845022190')}
          >
            Explore demo
          </button>
        </div>
      </div>
    );
  }

  const handleRequestCustomerOtp = () => {
    setAuthError(null);
    if (authMode === 'signup' && nameInput.trim().length < 2) {
      setAuthError('Please enter your full name.');
      return;
    }
    const mobileCheck = validateIndianMobile(phoneInput);
    if (!mobileCheck.valid) {
      setAuthError(mobileCheck.error ?? 'Enter a valid 10-digit mobile number.');
      return;
    }
    const code = generateOtp();
    setExpectedOtp(code);
    setOtpInput(code);
    setOtpSent(true);
    onToast(`OTP sent to ${formatMobileDisplay(mobileCheck.normalized)}: ${code}`);
  };

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!otpSent) {
      handleRequestCustomerOtp();
      return;
    }

    if (otpInput.trim() !== expectedOtp) {
      setAuthError('Invalid OTP. Please enter the 4-digit code.');
      return;
    }

    const mobileCheck = validateIndianMobile(phoneInput);
    onCustomerComplete(
      nameInput.trim() || 'Aarav Kapoor',
      mobileCheck.valid ? mobileCheck.normalized : '9845022190'
    );
  };

  return (
    <div
      className="rns-scroll-area rns-animate-in"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 20px 26px',
        minHeight: '100%',
      }}
    >
      <FreshWeatherEffect variant="ambient" reducedMotion={reducedMotion} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
          <button
            type="button"
            className="rns-btn rns-btn-glass rns-btn-icon"
            onClick={() => {
              setOtpSent(false);
              setAuthError(null);
              onStepChange('welcome');
            }}
            aria-label="Back"
          >
            <ChevronLeft size={18} />
          </button>
          <RinselyLogo size="sm" />
          <div style={{ width: 42 }} />
        </div>

        <h2 style={{ fontSize: 25, fontWeight: 800, color: 'var(--ink-graphite)' }}>
          {authMode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ fontSize: 13.5, color: 'var(--ink-muted)', marginTop: 6 }}>
          Sign in to schedule effortless pickups &amp; track your garments live.
        </p>

        <div
          className="rns-glass"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            padding: 4,
            borderRadius: 16,
            marginTop: 20,
          }}
        >
          {(['login', 'signup'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setAuthMode(mode);
                setOtpSent(false);
                setAuthError(null);
              }}
              style={{
                border: 'none',
                borderRadius: 12,
                padding: '10px 12px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                background: authMode === mode ? '#FFFFFF' : 'transparent',
                color: authMode === mode ? 'var(--ink-graphite)' : 'var(--ink-muted)',
                boxShadow: authMode === mode ? 'var(--shadow-soft)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20 }}>
          {authMode === 'signup' && (
            <div>
              <label
                htmlFor="cust-name"
                style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 6 }}
              >
                Full Name
              </label>
              <input
                id="cust-name"
                className="rns-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your full name"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="cust-phone"
              style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 6 }}
            >
              Mobile Number
            </label>
            <input
              id="cust-phone"
              className="rns-input"
              inputMode="tel"
              value={phoneInput}
              onChange={(e) => {
                setPhoneInput(e.target.value);
                if (otpSent) setOtpSent(false);
              }}
              placeholder="+91 98450 00000"
            />
          </div>

          {otpSent && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label
                  htmlFor="cust-otp"
                  style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)' }}
                >
                  4-Digit OTP
                </label>
                <button
                  type="button"
                  onClick={handleRequestCustomerOtp}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#125BCE',
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <RefreshCw size={11} /> Resend OTP
                </button>
              </div>
              <input
                id="cust-otp"
                className="rns-input"
                inputMode="numeric"
                maxLength={4}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-digit OTP"
                style={{ letterSpacing: '0.3em', fontWeight: 700 }}
              />
            </div>
          )}

          {authError && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 12,
                background: 'rgba(217, 72, 72, 0.1)',
                color: '#B91C1C',
                fontSize: 12.5,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={15} />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="submit"
            className="rns-btn rns-btn-primary"
            style={{ width: '100%', minHeight: 50, marginTop: 6, fontSize: 15 }}
          >
            <span>
              {otpSent
                ? authMode === 'login'
                  ? 'Sign In to RINSELY'
                  : 'Create Account & Enter'
                : authMode === 'login'
                  ? 'Sign In'
                  : 'Get Started'}
            </span>
            <ArrowRight size={18} />
          </button>
        </form>
      </div>

      {/* Subtle Secondary Partner Link at Bottom */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          marginTop: 28,
          paddingTop: 14,
          borderTop: '1px solid rgba(23, 45, 59, 0.08)',
        }}
      >
        <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
          Are you a laundry partner?{' '}
        </span>
        <button
          type="button"
          onClick={() => onStepChange('partner-auth')}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: 'var(--ocean-deep)',
            fontSize: 12.5,
            fontWeight: 600,
            textDecoration: 'underline',
            cursor: 'pointer',
          }}
        >
          Shop Login
        </button>
      </div>
    </div>
  );
};
