import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';

const FlavorDialog = ({ item, onAddToCart, children }) => {
  const [selectedOption, setSelectedOption] = useState(item.options?.[0] ?? '');
  const [isOpen, setIsOpen] = useState(false);

  const handleAddToCart = () => {
    onAddToCart({ ...item, option: selectedOption });
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[420px] bg-surface border border-rule rounded-none p-6">
        <DialogHeader className="pb-4 border-b border-rule text-left">
          <DialogTitle className="font-display text-2xl font-normal text-ink">
            {item.name}
          </DialogTitle>
          <DialogDescription className="text-sm text-ink-muted mt-1">
            Choose an option before adding to your cart.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <RadioGroup
            value={selectedOption}
            onValueChange={setSelectedOption}
            className="space-y-2"
          >
            {item.options.map((option) => (
              <Label
                key={option}
                htmlFor={option}
                className={`flex items-center gap-3 px-3.5 py-3 border cursor-pointer transition-colors duration-150 ${
                  selectedOption === option
                    ? 'border-cafe bg-cafe-soft/50 text-ink'
                    : 'border-rule bg-surface hover:bg-paper text-ink-2'
                }`}
              >
                <RadioGroupItem
                  value={option}
                  id={option}
                  className="border-rule-strong text-cafe"
                />
                <span className="text-sm font-medium">{option}</span>
              </Label>
            ))}
          </RadioGroup>
        </div>

        <DialogFooter className="pt-4 border-t border-rule">
          <Button
            onClick={handleAddToCart}
            className="w-full sm:w-auto rounded-full bg-cafe hover:bg-cafe-hover text-cafe-ink font-semibold px-6 transition-colors duration-150 cursor-pointer"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add to cart · ₹{item.price}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FlavorDialog;
