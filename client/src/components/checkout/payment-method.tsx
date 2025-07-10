import { useState } from "react";
import { useLocation } from "wouter";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CartItem, Product } from "@shared/schema";

interface PaymentMethodProps {
  onProcessingChange: (processing: boolean) => void;
  cartItems: (CartItem & { product: Product })[];
  total: number;
}

export default function PaymentMethod({ onProcessingChange, cartItems, total }: PaymentMethodProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    onProcessingChange(true);

    try {
      // Process payment with Stripe (handles both card and crypto automatically)
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/confirmation`,
        },
        redirect: "if_required",
      });

      if (error) {
        if (error.type === "card_error" || error.type === "validation_error") {
          throw new Error(error.message);
        }
        // For other errors (like crypto redirects), let them handle themselves
        return;
      }

      // If payment succeeded without redirect, create order
      if (paymentIntent && paymentIntent.status === "succeeded") {
        const orderData = {
          total: total.toFixed(2),
          subtotal: (total / 1.0825).toFixed(2), // Remove tax to get subtotal
          tax: (total * 0.0825).toFixed(2),
          shipping: "0.00",
          paymentMethod: "stripe",
          paymentIntentId: paymentIntent.id,
          shippingAddress: "John Smith\n123 Tech Street\nSan Francisco, CA 94105\nUnited States",
          billingAddress: "John Smith\n123 Tech Street\nSan Francisco, CA 94105\nUnited States",
          sessionId: localStorage.getItem("cart-session-id"),
          items: cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        };

        const response = await apiRequest("POST", "/api/orders", orderData);
        const order = await response.json();

        // Redirect to confirmation page
        setLocation(`/confirmation/${order.id}`);
      }
      
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "An error occurred while processing your payment",
        variant: "destructive",
      });
    } finally {
      onProcessingChange(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Payment method</h2>
      
      {/* Crypto Support Notice */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <div className="flex items-center mb-2">
          <Wallet className="text-indigo-600 mr-2 h-5 w-5" />
          <span className="font-medium text-indigo-900">Crypto Payments Now Available!</span>
          <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">
            1.5% Fee
          </Badge>
        </div>
        <p className="text-sm text-indigo-800">
          Pay with USDC, USDT, or PYUSD directly from your wallet. Supported on Ethereum, Solana, and Polygon networks.
        </p>
        <div className="flex items-center space-x-4 mt-2">
          <div className="flex items-center space-x-1">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">U</span>
            </div>
            <span className="text-sm text-indigo-700">USDC</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">T</span>
            </div>
            <span className="text-sm text-indigo-700">USDT</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">P</span>
            </div>
            <span className="text-sm text-indigo-700">PYUSD</span>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* Stripe Payment Element - includes both card and crypto options */}
        <div className="space-y-4">
          <PaymentElement 
            options={{
              layout: "accordion",
              paymentMethodOrder: ['card', 'crypto'],
            }}
          />
        </div>
      </form>
    </div>
  );
}
