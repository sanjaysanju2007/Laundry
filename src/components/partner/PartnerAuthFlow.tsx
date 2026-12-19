import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Store,
  User,
  XCircle,
} from 'lucide-react';
import type { GstStatus, PartnerAccount } from '../../types/rinsely';
import {
  formatMobileDisplay,
  generateOtp,
  generateSalt,
  hashPassword,
  normalizeMobile,
  validateEmail,
  validateGSTIN,
  validateIndianMobile,
  verifyPassword,
} from '../../utils/authCrypto';
import { FreshWeatherEffect } from '../ui/FreshWeatherEffect';
import { RinselyLogo, StatusBadge } from '../ui/GlassPrimitives';

interface PartnerAuthFlowProps {
  partnerAccounts: PartnerAccount[];
  onRegisterPartner: (account: PartnerAccount) => void;
  onPartnerAuthenticated: (account: PartnerAccount) => void;
  onBackToCustomerLogin: () => void;
  onOpenAdminReview: () => void;
  onToast: (msg: string) => void;
  reducedMotion?: boolean;
}

type PartnerAuthView = 'login' | 'register' | 'otp' | 'status';

export const PartnerAuthFlow: React.FC<PartnerAuthFlowProps> = ({
  partnerAccounts,
  onRegisterPartner,
  onPartnerAuthenticated,
  onBackToCustomerLogin,
  onOpenAdminReview,
  onToast,
  reducedMotion = false,
}) => {
  const [view, setView] = useState<PartnerAuthView>('login');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Registration state
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstStatus, setGstStatus] = useState<GstStatus>('registered');
  const [gstin, setGstin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  // OTP state
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');

  // Status inspection state
  const [statusAccountId, setStatusAccountId] = useState<string | null>(null);
  const statusAccount =
    partnerAccounts.find((p) => p.id === statusAccountId) ?? null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const idTrimmed = loginIdentifier.trim();
    if (!idTrimmed || !loginPassword) {
      setError('Enter your registered mobile/email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedMob = normalizeMobile(idTrimmed);
      const account = partnerAccounts.find(
        (p) =>
          p.mobile === normalizedMob ||
          p.email.toLowerCase() === idTrimmed.toLowerCase()
      );

      if (!account) {
        setError('No shop partner account found with these details.');
        return;
      }

      const pwdOk = await verifyPassword(
        loginPassword,
        account.passwordSalt,
        account.passwordHash
      );
      if (!pwdOk) {
        setError('Incorrect password. Please try again.');
        return;
      }

      if (account.verificationStatus !== 'approved') {
        setStatusAccountId(account.id);
        setView('status');
        return;
      }

      onPartnerAuthenticated(account);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegistrationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (shopName.trim().length < 2) {
      setError('Enter your shop or business name.');
      return;
    }
    if (ownerName.trim().length < 2) {
      setError('Enter the owner’s full name.');
      return;
    }

    const mobileCheck = validateIndianMobile(mobile);
    if (!mobileCheck.valid) {
      setError(mobileCheck.error ?? 'Invalid mobile number.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    if (address.trim().length < 8) {
      setError('Enter the complete shop address.');
      return;
    }

    if (gstStatus === 'registered') {
      const gstCheck = validateGSTIN(gstin);
      if (!gstCheck.valid) {
        setError(gstCheck.error ?? 'Invalid GSTIN.');
        return;
      }
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const duplicate = partnerAccounts.find(
      (p) =>
        p.mobile === mobileCheck.normalized ||
        p.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (duplicate) {
      setError('A shop account with this mobile number or email already exists.');
      return;
    }

    const code = generateOtp();
    setGeneratedOtp(code);
    setOtpInput('');
    setView('otp');
    onToast(`OTP sent to ${formatMobileDisplay(mobileCheck.normalized)}: ${code}`);
  };

  const handleResendOtp = () => {
    const code = generateOtp();
    setGeneratedOtp(code);
    setOtpInput('');
    setError(null);
    const mobileCheck = validateIndianMobile(mobile);
    onToast(`New OTP sent to ${formatMobileDisplay(mobileCheck.normalized)}: ${code}`);
  };

  const handleVerifyOtpAndCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpInput.trim() !== generatedOtp) {
      setError('Invalid OTP. Please check the 4-digit code sent to your mobile.');
      return;
    }

    setSubmitting(true);
    try {
      const mobileCheck = validateIndianMobile(mobile);
      const gstCheck = gstStatus === 'registered' ? validateGSTIN(gstin) : null;
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const newAccount: PartnerAccount = {
        id: `partner-${Date.now()}`,
        shopName: shopName.trim(),
        ownerName: ownerName.trim(),
        mobile: mobileCheck.normalized,
        email: email.trim().toLowerCase(),
        address: address.trim(),
        gstStatus,
        gstin: gstStatus === 'registered' && gstCheck ? gstCheck.normalized : undefined,
        mobileVerified: true,
        verificationStatus: 'pending',
        passwordHash,
        passwordSalt: salt,
        submittedAt: new Date().toISOString(),
      };

      onRegisterPartner(newAccount);
      setStatusAccountId(newAccount.id);
      setView('status');
      onToast('Mobile verified! Application submitted for admin review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="rns-scroll-area rns-animate-in"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 20px 28px',
        minHeight: '100%',
      }}
    >
      <FreshWeatherEffect variant="ambient" reducedMotion={reducedMotion} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <button
            type="button"
            className="rns-btn rns-btn-glass rns-btn-icon"
            onClick={() => {
              setError(null);
              if (view === 'otp') setView('register');
              else if (view === 'status') setView('login');
              else onBackToCustomerLogin();
            }}
            aria-label="Back"
          >
            <ChevronLeft size={18} />
          </button>

          <RinselyLogo size="sm" />

          <button
            type="button"
            onClick={onOpenAdminReview}
            className="rns-btn rns-btn-glass"
            style={{ minHeight: 34, padding: '0 10px', fontSize: 11 }}
            title="Admin Partner Review"
          >
            <ShieldCheck size={13} color="#125BCE" />
            <span>Admin</span>
          </button>
        </div>

        {/* Status View */}
        {view === 'status' && statusAccount && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              className="rns-glass-strong"
              style={{
                padding: 20,
                borderRadius: 24,
                border:
                  statusAccount.verificationStatus === 'approved'
                    ? '1.5px solid rgba(22, 184, 166, 0.45)'
                    : statusAccount.verificationStatus === 'rejected'
                      ? '1.5px solid rgba(217, 72, 72, 0.35)'
                      : '1.5px solid rgba(217, 119, 36, 0.35)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className="rns-type-label" style={{ color: 'var(--ink-muted)' }}>
                  Partner Account Status
                </span>
                {statusAccount.verificationStatus === 'pending' && (
                  <span
                    className="rns-pill"
                    style={{ background: 'rgba(217, 119, 36, 0.14)', color: '#B45309' }}
                  >
                    <Clock size={12} /> Pending Verification
                  </span>
                )}
                {statusAccount.verificationStatus === 'approved' && (
                  <span
                    className="rns-pill"
                    style={{ background: 'rgba(22, 184, 166, 0.16)', color: '#0F766E' }}
                  >
                    <CheckCircle2 size={12} /> Approved
                  </span>
                )}
                {statusAccount.verificationStatus === 'rejected' && (
                  <span
                    className="rns-pill"
                    style={{ background: 'rgba(217, 72, 72, 0.14)', color: '#B91C1C' }}
                  >
                    <XCircle size={12} /> Rejected
                  </span>
                )}
              </div>

              <h2 style={{ fontSize: 21, fontWeight: 800, color: 'var(--ink-graphite)' }}>
                {statusAccount.shopName}
              </h2>
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 4 }}>
                Owner: {statusAccount.ownerName} • {formatMobileDisplay(statusAccount.mobile)}
              </p>

              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 16,
                  background: 'rgba(245, 248, 247, 0.85)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: 12.5,
                  color: 'var(--ink-secondary)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Mobile OTP</span>
                  <strong style={{ color: '#16B8A6' }}>
                    {statusAccount.mobileVerified ? 'Verified' : 'Unverified'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>GST Status</span>
                  <strong>
                    {statusAccount.gstStatus === 'registered'
                      ? `Registered (${statusAccount.gstin})`
                      : 'Unregistered'}
                  </strong>
                </div>
              </div>

              {statusAccount.verificationStatus === 'pending' && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 14,
                    background: 'rgba(217, 119, 36, 0.08)',
                    fontSize: 12.5,
                    color: '#92400E',
                    lineHeight: 1.45,
                  }}
                >
                  Your shop application is under admin review. Partner Dashboard access will be unlocked once approved.
                </div>
              )}

              {statusAccount.verificationStatus === 'rejected' && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 14,
                    background: 'rgba(217, 72, 72, 0.08)',
                    fontSize: 12.5,
                    color: '#991B1B',
                    lineHeight: 1.45,
                  }}
                >
                  <strong>Reason:</strong>{' '}
                  {statusAccount.rejectionReason || 'Submitted business details could not be verified.'}
                </div>
              )}
            </div>

            {statusAccount.verificationStatus === 'approved' ? (
              <button
                type="button"
                className="rns-btn rns-btn-primary"
                style={{ width: '100%', minHeight: 48 }}
                onClick={() => onPartnerAuthenticated(statusAccount)}
              >
                <span>Open Partner Dashboard</span>
                <ArrowRight size={17} />
              </button>
            ) : (
              <button
                type="button"
                className="rns-btn rns-btn-glass"
                style={{ width: '100%' }}
                onClick={onOpenAdminReview}
              >
                <ShieldCheck size={16} color="#125BCE" />
                <span>Review in Admin Console</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setView('login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--ocean-deep)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '6px 0',
              }}
            >
              Back to Shop Login
            </button>
          </div>
        )}

        {/* OTP Verification View */}
        {view === 'otp' && (
          <form onSubmit={handleVerifyOtpAndCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <StatusBadge variant="verified" label="Step 2 of 2 · Mobile OTP" />
            </div>
            <h2 style={{ fontSize: 23, fontWeight: 800, color: 'var(--ink-graphite)' }}>
              Verify registered mobile
            </h2>
            <p style={{ fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
              Enter the 4-digit OTP sent to{' '}
              <strong>{formatMobileDisplay(normalizeMobile(mobile))}</strong> to submit your shop for verification.
            </p>

            <div
              style={{
                padding: '10px 12px',
                borderRadius: 14,
                background: 'rgba(22, 184, 166, 0.12)',
                border: '1px solid rgba(22, 184, 166, 0.25)',
                fontSize: 12,
                color: '#0F766E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <span>
                Demo SMS Code: <strong>{generatedOtp}</strong>
              </span>
              <button
                type="button"
                onClick={handleResendOtp}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#125BCE',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <RefreshCw size={12} /> Resend
              </button>
            </div>

            <div>
              <label
                htmlFor="partner-otp"
                style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 6 }}
              >
                4-Digit OTP
              </label>
              <input
                id="partner-otp"
                className="rns-input"
                inputMode="numeric"
                maxLength={4}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 4-digit OTP"
                style={{ letterSpacing: '0.35em', fontSize: 18, fontWeight: 700, textAlign: 'center' }}
              />
            </div>

            {error && (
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
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rns-btn rns-btn-primary"
              style={{ width: '100%', minHeight: 48, marginTop: 6 }}
            >
              <span>{submitting ? 'Verifying…' : 'Verify & Submit Application'}</span>
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {/* Login / Register Tabs */}
        {(view === 'login' || view === 'register') && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Store size={17} color="#16B8A6" />
              <span className="rns-type-label" style={{ color: '#16B8A6', fontWeight: 700 }}>
                RINSELY Shop Partner Portal
              </span>
            </div>

            <h2 style={{ fontSize: 23, fontWeight: 800, color: 'var(--ink-graphite)' }}>
              {view === 'login' ? 'Shop Partner Sign In' : 'Register Your Laundry Shop'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>
              {view === 'login'
                ? 'Approved partners can manage bookings, pricing & payouts.'
                : 'Submit your business & GST details for admin verification.'}
            </p>

            <div
              className="rns-glass"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                padding: 4,
                borderRadius: 16,
                marginTop: 16,
                marginBottom: 16,
              }}
            >
              {(['login', 'register'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setView(tab);
                  }}
                  style={{
                    border: 'none',
                    borderRadius: 12,
                    padding: '9px 12px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: view === tab ? '#FFFFFF' : 'transparent',
                    color: view === tab ? 'var(--ink-graphite)' : 'var(--ink-muted)',
                    boxShadow: view === tab ? 'var(--shadow-soft)' : 'none',
                  }}
                >
                  {tab === 'login' ? 'Partner Sign In' : 'Register Shop'}
                </button>
              ))}
            </div>

            {view === 'login' ? (
              <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label
                    htmlFor="partner-login-id"
                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 5 }}
                  >
                    Registered Mobile or Email
                  </label>
                  <input
                    id="partner-login-id"
                    className="rns-input"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g. 9880011223 or ops@atelierblanc.in"
                  />
                </div>

                <div>
                  <label
                    htmlFor="partner-login-pwd"
                    style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 5 }}
                  >
                    Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id="partner-login-pwd"
                      type={showLoginPwd ? 'text' : 'password'}
                      className="rns-input"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      style={{ paddingRight: 42 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPwd(!showLoginPwd)}
                      aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {showLoginPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && (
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
                    <ShieldAlert size={15} />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="rns-btn rns-btn-primary"
                  style={{ width: '100%', minHeight: 48, marginTop: 6 }}
                >
                  <span>{submitting ? 'Signing in…' : 'Sign In to Partner Console'}</span>
                  <ArrowRight size={17} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegistrationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Store size={13} color="#125BCE" /> Shop / Business Name *
                  </label>
                  <input
                    className="rns-input"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. AquaPress Laundry Studio"
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <User size={13} color="#125BCE" /> Owner Name *
                  </label>
                  <input
                    className="rns-input"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Full name of business owner"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                      <Phone size={13} color="#125BCE" /> Mobile Number *
                    </label>
                    <input
                      className="rns-input"
                      inputMode="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="10-digit mobile"
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                      <Mail size={13} color="#125BCE" /> Email Address *
                    </label>
                    <input
                      className="rns-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="shop@domain.in"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <MapPin size={13} color="#125BCE" /> Shop Address *
                  </label>
                  <input
                    className="rns-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, locality, city & PIN code"
                  />
                </div>

                {/* GST Registration Status & GSTIN */}
                <div
                  className="rns-glass"
                  style={{ padding: 12, borderRadius: 16, display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-graphite)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <FileCheck2 size={14} color="#16B8A6" /> GST Registration Status *
                  </label>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {([
                      { id: 'registered' as GstStatus, label: 'GST Registered' },
                      { id: 'unregistered' as GstStatus, label: 'Not Registered' },
                    ]).map((opt) => {
                      const active = gstStatus === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGstStatus(opt.id)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 12,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: active ? '1.5px solid #125BCE' : '1px solid rgba(23,45,59,0.12)',
                            background: active ? 'rgba(18, 91, 206, 0.08)' : '#FFFFFF',
                            color: active ? '#125BCE' : 'var(--ink-secondary)',
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {gstStatus === 'registered' ? (
                    <div>
                      <label
                        htmlFor="partner-gstin"
                        style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 4 }}
                      >
                        15-Character GSTIN Number *
                      </label>
                      <input
                        id="partner-gstin"
                        className="rns-input"
                        maxLength={15}
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="e.g. 29ABCDE1234F1Z5"
                        style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}
                      />
                    </div>
                  ) : (
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      Unregistered micro-businesses can still apply and will be verified via address &amp; owner KYC.
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                      <Lock size={13} color="#125BCE" /> Password *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        className="rns-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars"
                        style={{ paddingRight: 36 }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPwd(!showRegPwd)}
                        aria-label="Toggle password visibility"
                        style={{
                          position: 'absolute',
                          right: 10,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {showRegPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)', display: 'block', marginBottom: 4 }}>
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      className="rns-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter"
                    />
                  </div>
                </div>

                {error && (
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
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="rns-btn rns-btn-primary"
                  style={{ width: '100%', minHeight: 48, marginTop: 4 }}
                >
                  <span>Send OTP &amp; Continue</span>
                  <ArrowRight size={17} />
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {/* Subtle return link */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: 18 }}>
        <button
          type="button"
          onClick={onBackToCustomerLogin}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--ink-muted)',
            fontSize: 12.5,
            cursor: 'pointer',
          }}
        >
          Looking to book laundry?{' '}
          <span style={{ color: 'var(--ocean-deep)', fontWeight: 600, textDecoration: 'underline' }}>
            Customer Sign In
          </span>
        </button>
      </div>
    </div>
  );
};
