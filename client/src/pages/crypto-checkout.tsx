import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import OrderSummary from "@/components/checkout/order-summary";
import ShippingAddress from "@/components/checkout/shipping-address";
import { Badge } from "@/components/ui/badge";
import { Wallet, ArrowLeft } from "lucide-react";
import { CartItem, Product } from "@shared/schema";
import { useCart } from "@/components/cart/cart-context";
import { apiRequest } from "@/lib/queryClient";
import PaymentMethodCrypto from "@/components/checkout/payment-method-crypto";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function CryptoCheckout() {
  const { cartItems, getCartTotal } = useCart();
  const [clientSecret, setClientSecret] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const sessionParam = urlParams.get('session');
  const amountParam = urlParams.get('amount');

  const subtotal = getCartTotal();
  const tax = subtotal * 0.0825;
  const total = amountParam ? parseFloat(amountParam) : subtotal + tax;

  useEffect(() => {
    // Create PaymentIntent with crypto support
    apiRequest("POST", "/api/create-crypto-payment-intent", { 
      amount: total.toFixed(2),
      currency: "usd"
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((error) => {
        console.error('Error creating payment intent:', error);
      });
  }, [total]);

  // Show loading if we're still loading cart data and no amount parameter
  if (cartItems.length === 0 && !amountParam) {
    return (
      <>
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <Link href="/">
            <button className="bg-amazon-orange hover:bg-amazon-orange/90 text-white px-6 py-2 rounded-md">
              Continue Shopping
            </button>
          </Link>
        </div>
      </>
    );
  }

  if (!clientSecret) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-amazon-orange border-t-transparent rounded-full" />
        </div>
      </>
    );
  }

  return (
    <div>
      <Header />
      
      {/* Progress Bar */}
      <div className="bg-amazon-gray border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-8">
              <div className="flex items-center text-amazon-orange">
                <div className="w-6 h-6 bg-amazon-orange rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">1</div>
                <span className="font-medium">Cart</span>
              </div>
              <div className="flex items-center text-amazon-orange">
                <div className="w-6 h-6 bg-amazon-orange rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">2</div>
                <span className="font-medium">Crypto Checkout</span>
              </div>
              <div className="flex items-center text-gray-400">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">3</div>
                <span>Confirmation</span>
              </div>
            </div>
            <Link href="/checkout">
              <button className="flex items-center text-amazon-blue hover:text-amazon-blue/80 text-sm">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Card Checkout
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Crypto Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center mb-2">
                <Wallet className="h-6 w-6 mr-2" />
                <h1 className="text-2xl font-bold">Crypto Checkout</h1>
                <Badge className="ml-3 bg-yellow-400 text-yellow-900 hover:bg-yellow-400">
                  Full Crypto Experience
                </Badge>
              </div>
              <p className="text-blue-100">Pay with USDC, USDT, or PYUSD from your wallet</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">U</span>
                </div>
                <span className="text-sm">USDC</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">T</span>
                </div>
                <span className="text-sm">USDT</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">P</span>
                </div>
                <span className="text-sm">PYUSD</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <ShippingAddress />
            
            <Elements 
              stripe={stripePromise} 
              options={{ 
                clientSecret,
                paymentMethodCreation: 'manual'
              }}
            >
              <PaymentMethodCrypto 
                onProcessingChange={setIsProcessing}
                cartItems={cartItems}
                total={total}
              />
            </Elements>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Elements 
              stripe={stripePromise} 
              options={{ 
                clientSecret,
                paymentMethodCreation: 'manual'
              }}
            >
              <OrderSummary 
                cartItems={cartItems}
                subtotal={subtotal}
                tax={tax}
                total={total}
                isProcessing={isProcessing}
              />
            </Elements>
          </div>
        </div>
      </div>
    </div>
  );
}