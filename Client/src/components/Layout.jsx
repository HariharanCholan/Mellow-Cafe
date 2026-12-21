import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Coffee, User, LogOut } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';

const Layout = () => {
  const { cartCount } = useCart();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthPage = location.pathname === '/login';

  if (isAuthPage) {
    return <Outlet />;
  }

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    localStorage.removeItem("userEmail");
    localStorage.removeItem("user");
    sessionStorage.removeItem("splashShown");
    navigate('/splash');
  };

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-rule">
        <nav className="max-w-[1180px] mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-14 sm:h-[72px]">
            <Link
              to="/"
              className="flex items-center gap-2 text-ink hover:text-cafe transition-colors duration-150 min-h-[40px]"
            >
              <Coffee className="h-5 w-5 text-cafe shrink-0" strokeWidth={1.75} />
              <span className="font-display text-lg sm:text-xl tracking-[-0.01em]">Mellow Café</span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-4">
              <Link
                to="/cart"
                aria-label={`Cart with ${cartCount} items`}
                className="inline-flex items-center justify-center gap-2 px-3 sm:px-3.5 min-h-[40px] rounded-full border border-rule bg-surface hover:border-cafe text-sm font-medium text-ink transition-colors duration-150"
              >
                <ShoppingBag className="h-4 w-4 text-cafe" strokeWidth={1.75} />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-cafe text-cafe-ink text-xs font-semibold tabular-nums">
                    {cartCount}
                  </span>
                )}
              </Link>

              <Link
                to="/profile"
                aria-label="Profile"
                className="inline-flex items-center justify-center gap-2 min-w-[40px] min-h-[40px] px-2.5 sm:px-3 rounded-full text-sm font-medium text-ink-2 hover:text-cafe hover:bg-paper-2 transition-colors duration-150"
              >
                <User className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">Account</span>
              </Link>

              <button
                type="button"
                aria-label="Sign out"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-1.5 min-w-[40px] min-h-[40px] px-2.5 sm:px-3 rounded-full text-sm font-medium text-ink-muted hover:text-cafe hover:bg-paper-2 transition-colors duration-150 cursor-pointer"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </nav>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-paper-2 border-t border-rule py-8 sm:py-10 mt-10 sm:mt-16">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-center sm:text-left text-sm text-ink-muted">
          <div className="flex items-center gap-2 text-ink">
            <Coffee className="h-4 w-4 text-cafe" strokeWidth={1.75} />
            <span className="font-display text-base">Mellow Café</span>
          </div>
          <p>Freshly brewed beverages and bakes, made to order since 2025.</p>
          <p className="tabular-nums">&copy; {new Date().getFullYear()} Mellow Café</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
