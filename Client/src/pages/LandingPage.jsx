import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Coffee } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 4000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <Helmet>
        <title>Mellow Café</title>
        <meta
          name="description"
          content="Freshly brewed coffee and house bakes prepared for counter pickup at Mellow Café."
        />
      </Helmet>

      <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-md"
        >
          <div className="mx-auto h-16 w-16 rounded-full border border-rule bg-surface flex items-center justify-center mb-6">
            <Coffee className="h-7 w-7 text-cafe" strokeWidth={1.5} />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl text-ink tracking-[-0.01em]">
            Mellow Café
          </h1>

          <p className="mt-3 text-base text-ink-2 leading-relaxed">
            Freshly brewed beverages and house bakes, prepared for counter pickup
          </p>

          <div className="mx-auto mt-10 w-44 h-px bg-rule overflow-hidden">
            <motion.div
              className="h-full w-full bg-cafe origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 3.8, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LandingPage;
