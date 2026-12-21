import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';
import API_BASE_URL from '@/config/api';

const OrderConfirmationPage = () => {
  const { clearCart, cartItems, totalAmount } = useCart();
  const submittedRef = useRef(false);

  useEffect(() => {
    const submitOrder = async () => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      try {
        const userEmail = localStorage.getItem('userEmail') || 'guest@mellowcafe.com';

        const res = await fetch(`${API_BASE_URL}/api/order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userEmail,
            items: cartItems,
            total: totalAmount,
          }),
        });

        const data = await res.json();
        if (res.ok) {
          console.log('Order saved to DB:', data);
        } else {
          console.error('Order error:', data.message);
        }
      } catch (err) {
        console.error('Order submit error:', err.message);
      } finally {
        clearCart();
      }
    };

    submitOrder();
  }, [cartItems, totalAmount, clearCart]);

  return (
    <>
      <Helmet>
        <title>Order Confirmed - Mellow Café</title>
        <meta name="description" content="Your order has been successfully placed." />
      </Helmet>

      <div className="min-h-[70vh] flex items-center justify-center bg-paper px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md bg-surface border border-rule p-8 sm:p-10 text-center"
        >
          <div className="mx-auto h-14 w-14 rounded-full bg-status-success-soft flex items-center justify-center mb-5">
            <CheckCircle2 className="h-7 w-7 text-status-success" strokeWidth={1.75} />
          </div>

          <h1 className="font-display text-3xl text-ink">Order confirmed</h1>

          <p className="mt-3 text-sm text-ink-2 leading-relaxed">
            Thank you for your order. Your items are being freshly prepared for pickup.
          </p>

          <p className="mt-3 pt-4 border-t border-rule text-xs text-ink-muted leading-relaxed">
            Please collect your order at the counter during your selected pickup window.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              asChild
              className="w-full sm:w-auto rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold px-6 transition-colors duration-150"
            >
              <Link to="/">Back to menu</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto rounded-full border-rule-strong text-ink hover:bg-paper-2 font-medium px-6 transition-colors duration-150"
            >
              <Link to="/profile">View orders</Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default OrderConfirmationPage;
