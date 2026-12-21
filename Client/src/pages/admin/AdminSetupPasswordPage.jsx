import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle2, Mail, Lock, Loader2, Coffee, AlertTriangle } from 'lucide-react';
import API_BASE_URL from '@/config/api';

const AdminSetupPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login: authLogin } = useAuth();

  const [verifyingToken, setVerifyingToken] = useState(true);
  const [tokenData, setTokenData] = useState(null);
  const [tokenError, setTokenError] = useState(null);

  const [otp, setOtp] = useState('');
  const [otpToken, setOtpToken] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError('No setup token provided. Please use the link sent to your email.');
      setVerifyingToken(false);
      return;
    }

    const checkToken = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/verify-setup-token?token=${token}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Invalid or expired setup token');
        }
        setTokenData(data);
      } catch (err) {
        setTokenError(err.message);
      } finally {
        setVerifyingToken(false);
      }
    };

    checkToken();
  }, [token]);

  const handleSendOtp = async () => {
    if (!tokenData?.email) return;
    setSendingOtp(true);
    try {
      const res = await fetch(`${API_BASE_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: tokenData.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to send OTP');
      setOtpToken(data.token);
      setOtpSent(true);
      toast({
        title: 'Verification code sent',
        description: `Sent a 6-digit code to ${tokenData.email}`,
      });
    } catch (err) {
      toast({
        title: 'Error sending OTP',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || !otpToken) return;
    setVerifyingOtp(true);
    try {
      const res = await fetch(`${API_BASE_URL}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp, token: otpToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid OTP');
      setOtpVerified(true);
      toast({
        title: 'Email verified',
        description: 'You can now create your portal password.',
      });
    } catch (err) {
      toast({
        title: 'Verification failed',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSetupPassword = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 6 characters.',
        variant: 'destructive',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: 'Passwords mismatch',
        description: 'The passwords you entered do not match.',
        variant: 'destructive',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/setup-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          password,
          otpToken: otpToken || undefined,
          otp: otp || undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to setup password');
      }

      authLogin(data.user, data.token);

      toast({
        title: 'Welcome to Mellow Café Portal',
        description: `Signed in as ${data.user.role}.`,
      });

      navigate('/admin/dashboard');
    } catch (err) {
      toast({
        title: 'Setup error',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (verifyingToken) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper p-5">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-cafe" />
          <p className="text-ink-muted text-sm">Validating invite link...</p>
        </div>
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-5 py-12">
        <div className="w-full max-w-md bg-surface border border-rule p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-status-danger-soft flex items-center justify-center text-status-danger mb-4">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl text-ink">Invalid setup link</h1>
          <p className="text-sm text-ink-muted mt-2">{tokenError}</p>
          <Link to="/login" className="block mt-6">
            <Button className="w-full h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold">
              Go to sign in
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-5 py-12">
      <div className="w-full max-w-lg bg-surface border border-rule p-7 sm:p-9">
        {/* Header */}
        <div className="pb-6 border-b border-rule">
          <div className="flex items-center gap-2 text-cafe mb-3">
            <Coffee className="h-4 w-4" strokeWidth={1.75} />
            <span className="text-xs font-semibold">Mellow Café Staff Onboarding</span>
          </div>
          <h1 className="font-display text-3xl text-ink">Set up your portal account</h1>
          <p className="text-sm text-ink-muted mt-1.5">
            Verify your email address and create a password for the staff dashboard.
          </p>
        </div>

        {/* Account & Role Summary */}
        <div className="py-4 border-b border-rule flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">Account</p>
            <p className="text-sm font-medium text-ink truncate">{tokenData?.email}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-ink-muted">Assigned role</p>
            <span className="inline-block mt-0.5 bg-cafe-soft text-cafe font-semibold text-xs px-2.5 py-0.5 rounded-full">
              {tokenData?.role}
            </span>
          </div>
        </div>

        {/* Step 1: Email Verification */}
        <div className="py-6 border-b border-rule space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold text-ink flex items-center gap-2">
              <Mail className="w-4 h-4 text-cafe" />
              1. Verify your email
            </Label>
            {otpVerified && (
              <span className="text-xs text-status-success font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified
              </span>
            )}
          </div>

          {!otpVerified ? (
            <div className="space-y-3">
              {!otpSent ? (
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  variant="outline"
                  className="w-full h-11 rounded-full border-rule-strong text-ink hover:bg-paper font-medium text-sm cursor-pointer"
                >
                  {sendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending code...
                    </>
                  ) : (
                    'Send 6-digit code to email'
                  )}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    maxLength={6}
                    onChange={(e) => setOtp(e.target.value.trim())}
                    className="rounded-none h-11 border-rule-strong bg-paper text-center font-mono tracking-widest text-base focus-visible:ring-0 focus-visible:border-cafe"
                  />
                  <Button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={verifyingOtp || otp.length < 6}
                    className="rounded-none h-11 bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold px-5 whitespace-nowrap cursor-pointer"
                  >
                    {verifyingOtp ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 bg-status-success-soft border border-status-success/20 text-status-success text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Email confirmed. Create your password below.</span>
            </div>
          )}
        </div>

        {/* Step 2: Set Password */}
        <form onSubmit={handleSetupPassword} className="pt-6 space-y-4">
          <Label className="text-sm font-semibold text-ink flex items-center gap-2">
            <Lock className="w-4 h-4 text-cafe" />
            2. Create your portal password
          </Label>

          <div className="space-y-1.5">
            <Label htmlFor="new-pass" className="text-sm text-ink-2 font-normal">
              New password (minimum 6 characters)
            </Label>
            <Input
              id="new-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-none h-11 border-rule-strong bg-paper focus-visible:ring-0 focus-visible:border-cafe"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm-pass" className="text-sm text-ink-2 font-normal">
              Confirm password
            </Label>
            <Input
              id="confirm-pass"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="rounded-none h-11 border-rule-strong bg-paper focus-visible:ring-0 focus-visible:border-cafe"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold text-sm transition-colors duration-150 mt-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Setting up account...
              </>
            ) : (
              'Complete setup and enter dashboard'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminSetupPasswordPage;
