import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Clock } from 'lucide-react';
import API_BASE_URL from '@/config/api';

const CartPage = () => {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, cartCount, clearCart } = useCart();
  const [pickupTime, setPickupTime] = useState('');
  const navigate = useNavigate();

  const handlePayment = async () => {
    if (!pickupTime) {
      alert('Please select a pickup time.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/payment/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: cartTotal }),
      });

      const order = await res.json();

      const options = {
        key: "rzp_test_SVu1xxl1piYCFI",
        amount: order.amount,
        currency: "INR",
        name: "Mellow Café",
        description: "Food Order",
        order_id: order.id,

        handler: async function (response) {
          try {
            const verifyRes = await fetch(`${API_BASE_URL}/api/payment/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                items: cartItems,
                totalAmount: cartTotal,
                userEmail: localStorage.getItem("userEmail") || "guest@mellowcafe.com",
                pickupTime
              }),
            });

            const data = await verifyRes.json();

            if (data.success) {
              clearCart();
              window.open(data.invoiceUrl, "_blank");
              navigate('/order-confirmation');
            } else {
              alert("Payment verification failed");
            }
          } catch (err) {
            console.error(err);
          }
        },

        theme: { color: "#8c3b1c" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
    }
  };

  const getPickupTimeOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 1; i <= 4; i++) {
      const pickupDate = new Date(now.getTime() + i * 60 * 60 * 1000);
      options.push(pickupDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
    return options;
  };

  return (
    <>
      <Helmet>
        <title>Your Cart - Mellow Café</title>
      </Helmet>

      <div className="bg-paper">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
          {/* Header */}
          <div className="pb-8 border-b border-rule">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-cafe transition-colors duration-150 mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Continue browsing
            </Link>

            <div className="flex items-baseline justify-between gap-4">
              <h1 className="font-display text-3xl sm:text-4xl text-ink">Your Cart</h1>
              <p className="text-sm text-ink-muted tabular-nums">
                {cartCount} {cartCount === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid lg:grid-cols-12 gap-10 items-start">
            {/* Cart Items */}
            <section className="lg:col-span-7">
              {cartItems.length === 0 ? (
                <div className="py-16 px-6 text-center bg-surface border border-rule">
                  <ShoppingBag className="mx-auto h-10 w-10 text-rule-strong mb-4" strokeWidth={1.5} />
                  <h2 className="font-display text-2xl text-ink">Your cart is empty</h2>
                  <p className="text-ink-muted text-sm mt-2">
                    Explore the menu to add beverages or bakes for pickup.
                  </p>
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center mt-6 px-6 py-2.5 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink text-sm font-semibold transition-colors duration-150"
                  >
                    Browse menu
                  </Link>
                </div>
              ) : (
                <div className="bg-surface border border-rule divide-y divide-rule">
                  <AnimatePresence initial={false}>
                    {cartItems.map((item) => (
                      <motion.div
                        key={item.cartId}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                        className="flex items-center justify-between gap-4 p-5"
                      >
                        <div className="min-w-0">
                          <p className="font-display text-lg text-ink truncate">{item.name}</p>
                          {item.option && (
                            <p className="text-xs text-ink-muted mt-0.5">{item.option}</p>
                          )}
                          <p className="text-xs text-ink-muted mt-1 tabular-nums">
                            ₹{item.price} each
                          </p>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="inline-flex items-center border border-rule bg-paper">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                              className="h-8 w-8 flex items-center justify-center text-ink-2 hover:text-cafe transition-colors duration-150 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-semibold text-ink tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                              className="h-8 w-8 flex items-center justify-center text-ink-2 hover:text-cafe transition-colors duration-150 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-display text-lg text-ink w-16 text-right tabular-nums">
                            ₹{item.price * item.quantity}
                          </span>

                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeFromCart(item.cartId)}
                            className="p-1.5 text-ink-muted hover:text-status-danger transition-colors duration-150 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </section>

            {/* Order Summary */}
            {cartItems.length > 0 && (
              <section className="lg:col-span-5">
                <div className="bg-surface border border-rule p-6 sm:p-7 sticky top-24">
                  <h2 className="font-display text-2xl text-ink pb-4 border-b border-rule">
                    Order summary
                  </h2>

                  <div className="space-y-3 py-4 text-sm text-ink-2 border-b border-rule">
                    {cartItems.map((item) => (
                      <div key={item.cartId} className="flex justify-between gap-4">
                        <span className="truncate">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="tabular-nums shrink-0 text-ink">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-baseline py-5 border-b border-rule">
                    <span className="text-sm font-semibold text-ink">Total</span>
                    <span className="font-display text-2xl text-ink tabular-nums">
                      ₹{cartTotal}
                    </span>
                  </div>

                  {/* Pickup Time */}
                  <div className="mt-5">
                    <label
                      htmlFor="pickup-time"
                      className="flex items-center gap-2 text-sm font-medium text-ink mb-2"
                    >
                      <Clock className="h-4 w-4 text-cafe" />
                      Pickup time
                    </label>
                    <select
                      id="pickup-time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full border border-rule-strong bg-paper px-3.5 py-2.5 text-sm text-ink cursor-pointer"
                    >
                      <option value="">Select a pickup slot</option>
                      {getPickupTimeOptions().map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pay Button */}
                  <Button
                    onClick={handlePayment}
                    className="w-full mt-6 h-11 rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold text-sm transition-colors duration-150 cursor-pointer"
                  >
                    Pay and place order
                  </Button>

                  <p className="text-center text-xs text-ink-muted mt-3">
                    Payments processed securely via Razorpay
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default CartPage;
