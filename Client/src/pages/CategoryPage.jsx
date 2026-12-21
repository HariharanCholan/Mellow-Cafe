import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useMenu } from '@/contexts/MenuContext';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import FlavorDialog from '@/components/FlavorDialog';

const CategoryPage = () => {
  const { categoryId } = useParams();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { categories, items: allItems, loading } = useMenu();
  const category = categories.find((c) => c.id === categoryId);
  const items = allItems[categoryId] || [];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-paper">
        <Loader2 className="h-6 w-6 animate-spin text-cafe" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-20 text-center">
        <p className="text-ink-muted text-sm mb-4">Category not found.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-cafe underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to menu
        </Link>
      </div>
    );
  }

  const handleAddToCart = (item) => {
    const itemName = item.option ? `${item.name} (${item.option})` : item.name;
    addToCart(item);
    toast({
      title: "Added to cart",
      description: `${itemName} has been added.`,
    });
  };

  return (
    <>
      <Helmet>
        <title>{category.name} - Mellow Café</title>
        <meta name="description" content={`Browse our delicious ${category.name}.`} />
      </Helmet>

      <div className="bg-paper">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-8 py-7 sm:py-12">
          {/* Header */}
          <div className="pb-6 sm:pb-8 border-b border-rule">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-cafe transition-colors duration-150 mb-4 sm:mb-6 min-h-[36px]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to menu
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4">
              <div>
                <h1 className="font-display text-[30px] sm:text-4xl text-ink leading-[1.12]">
                  {category.name}
                </h1>
                {category.description && (
                  <p className="mt-2 text-sm sm:text-base text-ink-2 max-w-xl">
                    {category.description}
                  </p>
                )}
              </div>
              <p className="text-xs sm:text-sm text-ink-muted tabular-nums shrink-0">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          {/* Printed Café Menu Ledger */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 mt-1 sm:mt-2">
            {items.map((item) => {
              const outOfStock = item.stock === 0;
              const lowStock = item.stock > 0 && item.stock < 10;

              return (
                <div
                  key={item.id ?? item.itemId ?? item._id}
                  className={`py-4 sm:py-5 border-b border-rule flex items-center justify-between gap-3 sm:gap-5 ${
                    outOfStock ? 'opacity-55' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h2 className="font-display text-lg sm:text-xl text-ink leading-snug">
                        {item.name}
                      </h2>
                      {item.size && (
                        <span className="text-xs text-ink-muted">{item.size}</span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-3 text-xs">
                      {outOfStock ? (
                        <span className="text-status-danger font-medium">Out of stock</span>
                      ) : lowStock ? (
                        <span className="text-status-warning font-medium tabular-nums">
                          Only {item.stock} left
                        </span>
                      ) : (
                        <span className="text-ink-muted">Available</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    <span className="font-display text-lg sm:text-xl text-ink tabular-nums">
                      ₹{item.price}
                    </span>

                    {item.options?.length > 0 ? (
                      <FlavorDialog item={item} onAddToCart={handleAddToCart}>
                        <Button
                          size="sm"
                          disabled={outOfStock}
                          className="rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink text-xs font-semibold px-4 h-10 sm:h-9 cursor-pointer disabled:opacity-45 transition-colors duration-150"
                        >
                          <Plus className="mr-1 h-3.5 w-3.5" />
                          Add
                        </Button>
                      </FlavorDialog>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(item)}
                        disabled={outOfStock}
                        className="rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink text-xs font-semibold px-4 h-10 sm:h-9 cursor-pointer disabled:opacity-45 transition-colors duration-150"
                      >
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        Add
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

export default CategoryPage;
