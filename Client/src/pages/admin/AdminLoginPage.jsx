import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowLeft, Coffee } from 'lucide-react';
import API_BASE_URL from '@/config/api';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login: authLogin } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Login Failed', description: data.message, variant: 'destructive' });
        return;
      }
      authLogin(data.user, data.token);
      if (data.user.role && ['admin', 'staff', 'worker', 'super_admin'].includes(data.user.role)) {
        navigate('/admin/dashboard');
      } else {
        toast({ title: 'Access Denied', description: "You don't have admin access yet.", variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper px-5 py-12">
      <div className="w-full max-w-[420px]">
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-cafe transition-colors duration-150 mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to customer sign in
        </button>

        <div className="bg-surface border border-rule p-7 sm:p-8">
          <div className="pb-6 mb-6 border-b border-rule">
            <div className="flex items-center gap-2 text-cafe mb-3">
              <Coffee className="h-4 w-4" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Mellow Café Staff</span>
            </div>
            <h1 className="font-display text-3xl text-ink">Staff portal</h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Sign in with your staff credentials to open the dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-ink">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                required
                onChange={handleChange}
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
                required
                onChange={handleChange}
                className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold text-sm transition-colors duration-150 mt-2 cursor-pointer"
            >
              Sign in to portal
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
