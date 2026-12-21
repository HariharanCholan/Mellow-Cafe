import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Loader2 } from 'lucide-react';
import { useMenu } from '@/contexts/MenuContext';

const categoryImages = {
  "hot-cold": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&auto=format&fit=crop",
  "starters": "https://images.unsplash.com/photo-1541014741259-de529411b96a?w=700&auto=format&fit=crop",
  "sandwiches": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&auto=format&fit=crop",
  "pizzas": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&auto=format&fit=crop",
  "cakes": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=700&auto=format&fit=crop",
  "pies": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=700&auto=format&fit=crop",
  "pastries": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=700&auto=format&fit=crop",
  "snacks": "https://images.unsplash.com/photo-1603046891726-36bfd957e0bf?w=700&auto=format&fit=crop",
  "cakes-brownies": "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=700&auto=format&fit=crop",
  "dry-cakes": "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=700&auto=format&fit=crop",
  "cookies": "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700&auto=format&fit=crop",
  "doughnuts-rolls": "https://images.unsplash.com/photo-1506224772180-d75b3efbe9be?w=700&auto=format&fit=crop",
  "breads": "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop",
};

const HomePage = () => {
  const { categories, loading, error } = useMenu();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-paper">
        <Loader2 className="h-6 w-6 animate-spin text-cafe" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-paper px-5">
        <p className="text-ink-muted text-sm">Failed to load menu. Please refresh.</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Mellow Café - Menu</title>
        <meta name="description" content="Welcome to Mellow Café! Explore our delicious menu." />
      </Helmet>

      <div className="bg-paper">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-8 pt-7 pb-6 sm:pt-14 sm:pb-10">
          {/* Editorial Masthead */}
          <section className="pb-7 sm:pb-10 border-b border-rule flex flex-col md:flex-row md:items-end md:justify-between gap-4 sm:gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-[32px] sm:text-5xl text-ink leading-[1.12] tracking-[-0.015em]">
                What would you like to enjoy today?
              </h1>
              <p className="mt-3 text-sm sm:text-base text-ink-2 max-w-lg leading-relaxed">
                Freshly brewed beverages, warm kitchen plates, and house bakes prepared for counter pickup.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-ink-muted tabular-nums shrink-0">
              {categories.length} menu sections
            </p>
          </section>

          {/* Category Editorial Grid */}
          <section aria-label="Menu categories" className="pt-7 sm:pt-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-7 sm:gap-y-10">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="group block focus-visible:outline-offset-4"
                >
                  <div className="aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden bg-paper-2 border border-rule">
                    <img
                      className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      src={
                        categoryImages[category.id] ||
                        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&auto=format&fit=crop"
                      }
                      alt={category.name}
                      loading="lazy"
                      onError={(e) => {
                        e.target.src =
                          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  <div className="pt-3.5 pb-4 border-b border-rule flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="font-display text-[22px] text-ink leading-snug group-hover:text-cafe transition-colors duration-150">
                        {category.name}
                      </h2>
                      {category.description && (
                        <p className="text-sm text-ink-muted mt-1 line-clamp-1">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-medium text-cafe shrink-0 underline decoration-rule-strong underline-offset-4 group-hover:decoration-cafe transition-colors duration-150">
                      View
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default HomePage;
