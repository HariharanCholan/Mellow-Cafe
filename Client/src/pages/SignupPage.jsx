import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet";

import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useToast } from "../components/ui/use-toast";
import { Coffee, CheckCircle2 } from "lucide-react";
import API_BASE_URL from "@/config/api";

import { auth, provider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

const SignupPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [otp, setOtp] = useState("");
  const [token, setToken] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }));
  };

  const handleGoogleSignup = async () => {
    try {
      await signInWithPopup(auth, provider);
      toast({ title: "Google Signup Successful" });
      navigate("/login");
    } catch (err) {
      toast({
        title: "Google Signup Failed",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const sendOTP = async () => {
    if (!formData.email) {
      toast({ title: "Enter email", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setToken(data.token);
      setOtpSent(true);

      toast({ title: "Verification code sent to your email" });
    } catch (err) {
      toast({
        title: "Failed to send OTP",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const verifyOTP = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          otp,
          token,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setIsVerified(true);
      toast({ title: "Email verified" });
    } catch (err) {
      toast({
        title: "Invalid or expired OTP",
        variant: "destructive",
      });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!isVerified) {
      toast({
        title: "Please verify email first",
        variant: "destructive",
      });
      return;
    }

    if (!formData.agree) {
      toast({
        title: "Accept terms to continue",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Registration Failed",
          description: data.message,
          variant: "destructive",
        });
        return;
      }

      toast({ title: "Account created" });
      navigate("/login");
    } catch {
      toast({ title: "Server Error", variant: "destructive" });
    }
  };

  return (
    <>
      <Helmet>
        <title>Create Account - Mellow Café</title>
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center bg-paper px-5 py-12">
        <div className="w-full max-w-[440px]">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="h-11 w-11 rounded-full border border-rule bg-surface flex items-center justify-center mb-3.5">
              <Coffee className="h-5 w-5 text-cafe" strokeWidth={1.75} />
            </div>
            <h1 className="font-display text-3xl text-ink">Create account</h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Join Mellow Café to order ahead and save your favourites.
            </p>
          </div>

          <div className="bg-surface border border-rule p-7 sm:p-8">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-sm font-medium text-ink">
                  Full name
                </Label>
                <Input
                  id="name"
                  placeholder="Jane Doe"
                  onChange={handleChange}
                  required
                  className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
                />
              </div>

              {/* Email + OTP */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-ink">
                  Email
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    onChange={handleChange}
                    required
                    disabled={isVerified}
                    className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
                  />
                  <Button
                    type="button"
                    onClick={sendOTP}
                    disabled={isVerified}
                    className="rounded-none h-11 bg-ink hover:bg-ink-2 text-surface text-xs font-semibold px-4 shrink-0 cursor-pointer disabled:opacity-45 transition-colors duration-150"
                  >
                    {otpSent ? "Resend" : "Send code"}
                  </Button>
                </div>
              </div>

              {/* OTP Input */}
              {otpSent && !isVerified && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-1.5"
                >
                  <Label className="text-sm font-medium text-ink">
                    Verification code
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-digit code"
                      className="rounded-none h-11 border-rule-strong bg-paper text-ink font-mono tracking-widest focus-visible:ring-0 focus-visible:border-cafe"
                    />
                    <Button
                      type="button"
                      onClick={verifyOTP}
                      className="rounded-none h-11 bg-cafe hover:bg-cafe-hover text-cafe-ink text-xs font-semibold px-4 shrink-0 cursor-pointer transition-colors duration-150"
                    >
                      Verify
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Verified Badge */}
              {isVerified && (
                <div className="flex items-center gap-2 text-sm text-status-success bg-status-success-soft border border-status-success/20 px-3.5 py-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Email verified</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-ink">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  onChange={handleChange}
                  required
                  className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-ink">
                  Confirm password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  onChange={handleChange}
                  required
                  className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  id="agree"
                  type="checkbox"
                  onChange={handleChange}
                  className="h-4 w-4 accent-[var(--color-accent)] cursor-pointer"
                />
                <Label htmlFor="agree" className="text-sm text-ink-2 cursor-pointer font-normal">
                  I agree to the{" "}
                  <span className="text-cafe underline underline-offset-4 font-medium">
                    Terms &amp; Conditions
                  </span>
                </Label>
              </div>

              <Button
                type="submit"
                className="w-full h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold text-sm transition-colors duration-150 mt-2 cursor-pointer"
              >
                Create account
              </Button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-rule" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-surface px-3 text-ink-muted">or</span>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleGoogleSignup}
                className="w-full h-11 rounded-full bg-surface hover:bg-paper text-ink border border-rule-strong font-medium text-sm transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2.5"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.107C18.29 1.926 15.474 1 12.24 1 6.01 1 1 6.01 1 12.24s5.01 11.24 11.24 11.24c6.502 0 10.822-4.57 10.822-11.025 0-.742-.08-1.305-.18-1.854H12.24z"
                  />
                </svg>
                Sign up with Google
              </Button>
            </form>

            <div className="text-center text-sm text-ink-muted mt-6 pt-5 border-t border-rule">
              Already have an account?{" "}
              <button
                type="button"
                className="font-semibold text-cafe hover:text-cafe-hover underline underline-offset-4 transition-colors duration-150 cursor-pointer"
                onClick={() => navigate("/login")}
              >
                Sign in
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SignupPage;
