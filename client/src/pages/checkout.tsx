import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useCart } from "@/components/cart/cart-context";
import ShippingAddress from "@/components/checkout/shipping-address";
import PaymentMethod from "@/components/checkout/payment-method";
import OrderSummary from "@/components/checkout/order-summary";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { cartItems, getCartTotal } = useCart();
  const { toast } = useToast();
  const [clientSecret, setClientSecret] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const total = getCartTotal();
  const tax = total * 0.0825;
  const finalTotal = total + tax;

  useEffect(() => {
    if (cartItems.length === 0) {
      setLocation("/cart");
      return;
    }

    // Create PaymentIntent
    apiRequest("POST", "/api/create-payment-intent", { 
      amount: finalTotal.toFixed(2),
      currency: "usd"
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((error) => {
        toast({
          title: "Error",
          description: "Failed to initialize payment. Please try again.",
          variant: "destructive",
        });
      });
  }, [cartItems.length, finalTotal, setLocation, toast]);

  if (cartItems.length === 0) {
    return null;
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-amazon-orange border-t-transparent rounded-full" />
      </div>
    );
  }

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: '#FF9900',
    },
  };

  const options = {
    clientSecret,
    appearance,
    // Enable manual payment method creation for crypto payments
    paymentMethodCreation: 'manual',
    loader: 'auto',
  };

  return (
    <div>
      {/* Header */}
      <header className="bg-amazon-blue shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-white text-xl font-bold">amazon</h1>
              <span className="text-gray-300 text-sm">Secure Checkout</span>
            </div>
            <div className="flex items-center text-white text-sm">
              <i className="fas fa-lock mr-2"></i>
              <span>SSL Encrypted</span>
            </div>
          </div>
        </div>
      </header>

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
                <span className="font-medium">Checkout</span>
              </div>
              <div className="flex items-center text-gray-400">
                <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">3</div>
                <span>Confirmation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <Elements 
          stripe={stripePromise} 
          options={options}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              <ShippingAddress />
              <PaymentMethod 
                onProcessingChange={setIsProcessing}
                cartItems={cartItems}
                total={finalTotal}
              />
              
              {/* Billing Address */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Billing address</h2>
                <div className="flex items-center">
                  <input type="checkbox" id="same-as-shipping" className="mr-3" defaultChecked />
                  <label htmlFor="same-as-shipping" className="text-gray-700">Same as shipping address</label>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <OrderSummary 
                cartItems={cartItems}
                subtotal={total}
                tax={tax}
                total={finalTotal}
                isProcessing={isProcessing}
              />
            </div>
          </div>
        </Elements>
      </div>

      {/* Loading Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 max-w-sm mx-4">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amazon-orange mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Payment</h3>
              <p className="text-gray-600 text-sm">Please wait while we securely process your payment...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
