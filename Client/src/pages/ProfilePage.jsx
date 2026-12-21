import React, { useEffect, useState } from 'react';
import { Helmet } from "react-helmet";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { ShoppingBag, Heart, RotateCcw, Plus, LogOut, ChevronDown, Loader2 } from 'lucide-react';
import API_BASE_URL from "@/config/api";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const navigate = useNavigate();
  const { addToCart, clearCart } = useCart() || {};
  const { user: authUser, logout, loading: authLoading } = useAuth();

  const user = authUser || (() => {
    try {
      const stored = localStorage.getItem("mellowCafeUser") || localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  const email = user?.email;

  const fetchProfile = async () => {
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/${email}`);
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
      } else {
        setProfile(user);
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      setProfile(user);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchOrders = async () => {
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile/orders/${email}`);
      const data = await res.json();
      setOrders(data.orders || []);

      const counts = {};
      data.orders?.forEach((order) => {
        order.items?.forEach((item) => {
          counts[item.name] = (counts[item.name] || 0) + 1;
        });
      });

      const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);

      setFavourites(sorted);
    } catch (err) {
      console.error("Orders fetch error:", err);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!email) {
      navigate("/login");
      return;
    }
    fetchProfile();
    fetchOrders();
  }, [email, authLoading]);

  const handleReorder = (items) => {
    clearCart();
    items.forEach((item) => {
      addToCart({
        id: `${item.name}-${item.price}`,
        name: item.name,
        price: item.price,
        option: null,
        quantity: item.quantity || 1,
      });
    });
    navigate("/cart");
  };

  const handleIncludeAll = (items) => {
    items.forEach((item) => {
      addToCart({
        id: `${item.name}-${item.price}`,
        name: item.name,
        price: item.price,
        option: null,
        quantity: item.quantity || 1,
      });
    });
    navigate("/cart");
  };

  const handleLogout = () => {
    logout();
    sessionStorage.removeItem("splashShown");
    navigate('/login');
  };

  if (!profile) {
    return (
      <div className="min-h-[60vh] bg-paper flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-cafe" />
          <p className="text-ink-muted text-sm">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Account - Mellow Café</title>
      </Helmet>

      <div className="bg-paper py-7 sm:py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-5 sm:space-y-6">
          {/* Profile Header */}
          <section className="bg-surface border border-rule p-5 sm:p-8">
            <div className="flex items-start justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full overflow-hidden border border-rule bg-paper-2 flex items-center justify-center shrink-0">
                  {profile.picture && profile.picture !== "null" ? (
                    <img
                      src={profile.picture}
                      alt={profile.name || "Profile"}
                      className="h-full w-full object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                  ) : (
                    <span className="font-display text-2xl text-ink-2">
                      {profile.name?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <h1 className="font-display text-2xl sm:text-3xl text-ink truncate">
                    {profile.name}
                  </h1>
                  <p className="text-ink-muted text-sm mt-0.5 truncate">{profile.email}</p>
                  {profile.phone && (
                    <p className="text-ink-muted text-sm tabular-nums">{profile.phone}</p>
                  )}
                  <span className="inline-block mt-2.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-cafe-soft text-cafe">
                    {profile.type === 'google' ? 'Google account' : 'Member'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-status-danger transition-colors duration-150 cursor-pointer shrink-0"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </section>

          {/* Favourites */}
          {favourites.length > 0 && (
            <section className="bg-surface border border-rule p-6">
              <div className="flex items-center gap-2 pb-3 border-b border-rule mb-4">
                <Heart className="h-4 w-4 text-cafe" strokeWidth={1.75} />
                <h2 className="font-display text-xl text-ink">Favourite dishes</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {favourites.map((dish, i) => (
                  <span
                    key={i}
                    className="bg-paper border border-rule text-ink text-sm px-3.5 py-1.5 rounded-full"
                  >
                    {dish}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Order History */}
          <section className="bg-surface border border-rule overflow-hidden">
            <button
              type="button"
              onClick={() => setShowOrders(!showOrders)}
              aria-expanded={showOrders}
              className="w-full flex items-center justify-between px-6 py-5 hover:bg-paper transition-colors duration-150 cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-cafe" strokeWidth={1.75} />
                <span className="font-display text-xl text-ink">Order history</span>
                {orders.length > 0 && (
                  <span className="bg-cafe-soft text-cafe text-xs font-semibold px-2.5 py-0.5 rounded-full tabular-nums">
                    {orders.length}
                  </span>
                )}
              </div>
              <ChevronDown
                className={`h-4 w-4 text-ink-muted transition-transform duration-150 ${
                  showOrders ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showOrders && (
              <div className="border-t border-rule">
                {orders.length === 0 ? (
                  <div className="text-center py-12 px-6">
                    <ShoppingBag className="h-8 w-8 text-rule-strong mx-auto mb-2" strokeWidth={1.5} />
                    <p className="text-ink-muted text-sm">
                      No orders yet. Explore the menu to place your first order.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-rule">
                    {orders.map((order) => (
                      <div key={order._id} className="p-6">
                        <div className="flex items-baseline justify-between mb-3">
                          <p className="text-xs text-ink-muted tabular-nums">
                            {new Date(order.timestamp).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                          <p className="font-display text-xl text-ink tabular-nums">
                            ₹{order.total || order.totalAmount || 0}
                          </p>
                        </div>

                        <ul className="space-y-1.5 mb-5">
                          {order.items.map((item, i) => (
                            <li key={i} className="text-sm text-ink-2 flex justify-between gap-4">
                              <span>{item.name}</span>
                              <span className="text-ink-muted tabular-nums">
                                × {item.quantity || 1}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleReorder(order.items)}
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-cafe-ink bg-cafe hover:bg-cafe-hover px-4 h-10 sm:h-auto sm:py-2 rounded-full transition-colors duration-150 cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reorder
                          </button>

                          <button
                            type="button"
                            onClick={() => handleIncludeAll(order.items)}
                            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-cafe bg-surface hover:bg-cafe-soft px-4 h-10 sm:h-auto sm:py-2 rounded-full transition-colors duration-150 cursor-pointer border border-rule-strong"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add to cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
