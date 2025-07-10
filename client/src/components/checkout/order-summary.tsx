import React, { useState } from "react";
import { useStripe, useElements } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Truck, Shield, Undo } from "lucide-react";
import { CartItem, Product } from "@shared/schema";

interface OrderSummaryProps {
  cartItems: (CartItem & { product: Product })[];
  subtotal: number;
  tax: number;
  total: number;
  isProcessing: boolean;
}

export default function OrderSummary({ cartItems, subtotal, tax, total, isProcessing }: OrderSummaryProps) {
  const [showCryptoEquivalent, setShowCryptoEquivalent] = useState(false);
  
  const stripe = useStripe();
  const elements = useElements();

  // Listen for payment method selection to show/hide crypto equivalent
  React.useEffect(() => {
    const radioButtons = document.querySelectorAll('input[name="payment-method"]');
    const handleRadioChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      setShowCryptoEquivalent(target.value === "stablecoin");
    };

    radioButtons.forEach(radio => {
      radio.addEventListener('change', handleRadioChange);
    });

    return () => {
      radioButtons.forEach(radio => {
        radio.removeEventListener('change', handleRadioChange);
      });
    };
  }, []);

  const handlePlaceOrder = () => {
    // Find the payment form and trigger submission
    const form = document.querySelector('form');
    if (form) {
      form.requestSubmit();
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>
      
      {/* Products */}
      <div className="space-y-4 mb-6">
        {cartItems.map((item) => (
          <div key={item.id} className="flex items-start space-x-3">
            <img 
              src={item.product.imageUrl} 
              alt={item.product.name}
              className="w-16 h-16 object-cover rounded-md"
            />
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">{item.product.name}</h4>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                <span className="font-medium">${(parseFloat(item.product.price) * item.quantity).toFixed(2)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Totals */}
      <div className="border-t border-gray-200 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal:</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Shipping:</span>
          <span className="text-green-600">FREE</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Tax:</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="border-t border-gray-200 pt-2">
          <div className="flex justify-between text-lg font-semibold">
            <span>Total:</span>
            <span className="text-amazon-orange">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Stablecoin Equivalent */}
      {showCryptoEquivalent && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-800 font-medium">Stablecoin Amount:</span>
            <span className="text-blue-900 font-semibold">{total.toFixed(2)} USDC</span>
          </div>
          <p className="text-xs text-blue-600 mt-1">Rate: 1 USDC = $1.00 USD</p>
        </div>
      )}

      {/* Place Order Button */}
      <Button 
        onClick={handlePlaceOrder}
        disabled={isProcessing || !stripe || !elements}
        className="w-full bg-amazon-orange hover:bg-amazon-orange/90 text-white font-medium py-3 px-4 mt-6"
      >
        <Lock className="mr-2 h-4 w-4" />
        {isProcessing ? "Processing..." : "Place your order"}
      </Button>

      {/* Security Badges */}
      <div className="mt-4 text-center">
        <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center">
            <Shield className="mr-1 h-3 w-3" />
            <span>SSL Secured</span>
          </div>
          <div className="flex items-center">
            <Undo className="mr-1 h-3 w-3" />
            <span>30-day returns</span>
          </div>
        </div>
      </div>

      {/* Prime Benefits */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <div className="flex items-center">
          <Truck className="text-blue-600 mr-2 h-4 w-4" />
          <div>
            <p className="text-sm font-medium text-blue-900">FREE One-Day Delivery</p>
            <p className="text-xs text-blue-700">Order within 2 hrs 14 mins</p>
          </div>
        </div>
      </div>
    </div>
  );
}
