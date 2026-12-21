import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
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
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center"
      >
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
          <motion.div
            className="h-full w-full bg-cafe origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 2.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default SplashPage;
