import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, Loader2, Coffee } from 'lucide-react';
import API_BASE_URL from '@/config/api';

const AdminRequestPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Request failed', description: data.message, variant: 'destructive' });
        return;
      }
      toast({ title: 'Request submitted', description: data.message });
      navigate('/login');
    } catch (err) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper px-5 py-12">
      <div className="w-full max-w-[440px]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-cafe transition-colors duration-150 mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="bg-surface border border-rule p-7 sm:p-8">
          <div className="pb-6 mb-6 border-b border-rule">
            <div className="flex items-center gap-2 text-cafe mb-3">
              <Coffee className="h-4 w-4" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Mellow Café Staff</span>
            </div>
            <h1 className="font-display text-3xl text-ink">Request staff access</h1>
            <p className="text-sm text-ink-muted mt-1.5">
              Submit your details and a café administrator will review your request.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-sm font-medium text-ink">
                Full name
              </Label>
              <Input
                id="name"
                required
                onChange={handleChange}
                className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
              />
            </div>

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
              <Label htmlFor="reason" className="text-sm font-medium text-ink">
                Reason (optional)
              </Label>
              <Input
                id="reason"
                onChange={handleChange}
                className="rounded-none h-11 border-rule-strong bg-paper text-ink focus-visible:ring-0 focus-visible:border-cafe"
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
                  Submitting...
                </>
              ) : (
                'Submit request'
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminRequestPage;
