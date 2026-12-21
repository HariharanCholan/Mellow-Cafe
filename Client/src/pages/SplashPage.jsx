import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee } from 'lucide-react';

const SplashPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    sessionStorage.setItem("splashShown", "true");

    const timer = setTimeout(() => {
      const userEmail = localStorage.getItem("userEmail");
      const googleUser = localStorage.getItem("user");

      if (userEmail || googleUser) {
        navigate('/');
      } else {
        navigate('/login');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper text-ink px-6 select-none">
      <div className="animate-cafe-in flex flex-col items-center text-center">
        <div className="h-16 w-16 rounded-full border border-rule bg-surface flex items-center justify-center mb-6">
          <Coffee className="h-7 w-7 text-cafe" strokeWidth={1.5} />
        </div>

        <h1 className="font-display text-4xl sm:text-5xl text-ink tracking-[-0.01em]">
          Mellow Café
        </h1>

        <p className="mt-3 text-sm sm:text-base text-ink-muted">
          Brewing happiness, one cup at a time.
        </p>

        <div className="mt-10 w-44 h-px bg-rule overflow-hidden">
          <div className="h-full w-full bg-cafe animate-cafe-bar" />
        </div>
      </div>
    </div>
  );
};

export default SplashPage;
