import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Coffee } from "lucide-react";
import API_BASE_URL from "@/config/api";

import { auth, provider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login: authLogin } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const payload = {
        email: user.email,
        name: user.displayName,
        picture: user.photoURL,
      };

      const response = await fetch(`${API_BASE_URL}/api/auth/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Google Login Failed",
          description: data.message,
          variant: "destructive",
        });
        return;
      }

      authLogin(data.user, data.token);
      toast({ title: "Logged in", description: "Signed in with Google" });
      navigate("/");
    } catch (err) {
      toast({
        title: "Google Login Error",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const payload = {
      email: formData.email,
      password: formData.password,
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Login Failed",
          description: data.message,
          variant: "destructive",
        });
        return;
      }

      authLogin(data.user, data.token);
      toast({ title: "Welcome back", description: "Login successful" });
      navigate("/");
    } catch (error) {
      toast({
        title: "Server Error",
        description: "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In - Mellow Café</title>
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center bg-paper px-4 py-8 sm:px-5 sm:py-12">
        <div className="w-full max-w-[420px]">
          <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
            <div className="h-11 w-11 rounded-full border border-rule bg-surface flex items-center justify-center mb-3">
              <Coffee className="h-5 w-5 text-cafe" strokeWidth={1.75} />
            </div>
            <h1 className="font-display text-[28px] sm:text-3xl text-ink">Sign in to Mellow Café</h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Order ahead for counter pickup and view past orders
            </p>
          </div>

          <div className="bg-surface border border-rule p-5 sm:p-8">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-ink">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  onChange={handleChange}
                  required
                  className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
                />
              </div>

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

              <Button
                type="submit"
                className="w-full h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold text-sm transition-colors duration-150 mt-2 cursor-pointer"
              >
                Sign in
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
                onClick={handleGoogleLogin}
                className="w-full h-11 rounded-full bg-surface hover:bg-paper text-ink border border-rule-strong font-medium text-sm transition-colors duration-150 cursor-pointer flex items-center justify-center gap-2.5"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.107C18.29 1.926 15.474 1 12.24 1 6.01 1 1 6.01 1 12.24s5.01 11.24 11.24 11.24c6.502 0 10.822-4.57 10.822-11.025 0-.742-.08-1.305-.18-1.854H12.24z"
                  />
                </svg>
                Continue with Google
              </Button>
            </form>

            <div className="text-center text-sm text-ink-muted mt-6 pt-5 border-t border-rule">
              New to Mellow Café?{" "}
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="font-semibold text-cafe hover:text-cafe-hover underline underline-offset-4 transition-colors duration-150 cursor-pointer"
              >
                Create an account
              </button>
            </div>
          </div>

          {/* Quiet Staff Access Strip */}
          <div className="mt-6 flex items-center justify-center gap-5 text-xs text-ink-muted">
            <button
              type="button"
              onClick={() => navigate("/admin-login")}
              className="hover:text-cafe underline decoration-rule-strong underline-offset-4 transition-colors duration-150 cursor-pointer"
            >
              Staff portal
            </button>
            <span aria-hidden="true" className="text-rule-strong">|</span>
            <button
              type="button"
              onClick={() => navigate("/admin-request")}
              className="hover:text-cafe underline decoration-rule-strong underline-offset-4 transition-colors duration-150 cursor-pointer"
            >
              Request staff access
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
