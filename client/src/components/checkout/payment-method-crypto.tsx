import { useState } from "react";
import { useLocation } from "wouter";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, Shield, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CartItem, Product } from "@shared/schema";

interface PaymentMethodCryptoProps {
  onProcessingChange: (processing: boolean) => void;
  cartItems: (CartItem & { product: Product })[];
  total: number;
}

export default function PaymentMethodCrypto({ onProcessingChange, cartItems, total }: PaymentMethodCryptoProps) {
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
      // Process payment with Stripe (full redirect support for crypto)
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/confirmation`,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      // If payment succeeded without redirect, create order
      if (paymentIntent && paymentIntent.status === "succeeded") {
        const orderData = {
          total: total.toFixed(2),
          subtotal: (total / 1.0825).toFixed(2),
          tax: (total * 0.0825).toFixed(2),
          shipping: "0.00",
          paymentMethod: "crypto",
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
      <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Crypto Payment</h2>
      
      {/* Crypto Benefits */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center mb-2">
            <Zap className="text-blue-600 mr-2 h-5 w-5" />
            <span className="font-medium text-blue-900">Fast Settlement</span>
          </div>
          <p className="text-sm text-blue-800">
            Instant on-chain settlement with your stablecoin wallet
          </p>
        </div>
        
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center mb-2">
            <Shield className="text-green-600 mr-2 h-5 w-5" />
            <span className="font-medium text-green-900">Secure & Trustless</span>
          </div>
          <p className="text-sm text-green-800">
            No intermediaries, direct wallet-to-wallet transfer
          </p>
        </div>
        
        <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <div className="flex items-center mb-2">
            <Wallet className="text-indigo-600 mr-2 h-5 w-5" />
            <span className="font-medium text-indigo-900">Multi-Chain</span>
          </div>
          <p className="text-sm text-indigo-800">
            Ethereum, Solana, and Polygon networks supported
          </p>
        </div>
      </div>

      {/* Supported Stablecoins */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <div className="flex items-center mb-3">
          <Wallet className="text-indigo-600 mr-2 h-5 w-5" />
          <span className="font-medium text-indigo-900">Supported Stablecoins</span>
          <Badge className="ml-2 bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            1.5% Fee
          </Badge>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">U</span>
            </div>
            <div>
              <div className="font-medium text-indigo-900">USDC</div>
              <div className="text-xs text-indigo-600">USD Coin</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">T</span>
            </div>
            <div>
              <div className="font-medium text-indigo-900">USDT</div>
              <div className="text-xs text-indigo-600">Tether USD</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">P</span>
            </div>
            <div>
              <div className="font-medium text-indigo-900">PYUSD</div>
              <div className="text-xs text-indigo-600">PayPal USD</div>
            </div>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* Stripe Payment Element with crypto support */}
        <div className="space-y-4">
          <PaymentElement 
            options={{
              layout: "accordion",
              paymentMethodOrder: ['crypto', 'card'],
            }}
          />
        </div>
      </form>
    </div>
  );
}