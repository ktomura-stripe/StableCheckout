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
      // First, submit the form to get payment method info
      const submitResult = await elements.submit();
      if (submitResult.error) {
        throw new Error(submitResult.error.message);
      }

      // Check if user selected crypto payment method
      const paymentMethod = await stripe.createPaymentMethod({
        elements,
        params: {
          type: 'card', // This will be overridden by the selected payment method
        },
      });

      // Handle crypto payments with proper redirect support
      if (paymentMethod.paymentMethod?.type === 'crypto') {
        toast({
          title: "Processing Crypto Payment",
          description: "Redirecting to secure wallet connection...",
        });

        // For crypto payments, use confirmPayment with redirect
        const { error } = await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/confirmation`,
          },
        });

        if (error) {
          throw new Error(error.message);
        }
        
        // This will redirect to crypto.link.com, so we won't reach here
        return;
      }

      // For card payments, proceed normally
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/confirmation`,
        },
        redirect: "if_required",
      });

      if (error) {
        throw new Error(error.message);
      }

      // Payment succeeded - create order
      toast({
        title: "Payment Successful",
        description: "Creating your order...",
      });

      // Determine the actual payment method used from the confirmed PaymentIntent
      let actualPaymentMethod = "Card";
      if (paymentIntent?.payment_method) {
        // Get the payment method from the confirmed payment intent
        const confirmedPaymentMethod = await stripe.retrievePaymentMethod(paymentIntent.payment_method as string);
        if (confirmedPaymentMethod.paymentMethod?.type === 'crypto') {
          actualPaymentMethod = "USDC";
        } else if (confirmedPaymentMethod.paymentMethod?.type === 'amazon_pay') {
          actualPaymentMethod = "Amazon Pay";
        } else if (confirmedPaymentMethod.paymentMethod?.card?.brand) {
          const brand = confirmedPaymentMethod.paymentMethod.card.brand;
          actualPaymentMethod = brand.charAt(0).toUpperCase() + brand.slice(1) + " Card";
        } else if (confirmedPaymentMethod.paymentMethod?.type === 'card') {
          actualPaymentMethod = "Card";
        }
      }

      const orderData = {
        total: total.toFixed(2),
        subtotal: (total / 1.0825).toFixed(2),
        tax: (total * 0.0825).toFixed(2),
        shipping: "0.00",
        paymentMethod: actualPaymentMethod,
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
      
      {/* Payment Methods Available */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
        <div className="flex items-center mb-2">
          <Wallet className="text-indigo-600 mr-2 h-5 w-5" />
          <span className="font-medium text-indigo-900">Multiple Payment Options</span>
          <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">
            Secure
          </Badge>
        </div>
        <p className="text-sm text-indigo-800">
          Pay with your credit card, Amazon Pay, or stablecoin wallet (USDC). Select your preferred payment method below.
        </p>
        <div className="flex items-center space-x-4 mt-2">
          <div className="flex items-center space-x-1">
            <CreditCard className="h-4 w-4 text-indigo-600" />
            <span className="text-sm text-indigo-700">Credit Cards</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">A</span>
            </div>
            <span className="text-sm text-indigo-700">Amazon Pay</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">U</span>
            </div>
            <span className="text-sm text-indigo-700">USDC</span>
          </div>

        </div>
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* Stripe Payment Element - includes both card and crypto options */}
        <div className="space-y-4">
          <PaymentElement 
            options={{
              layout: "accordion",
              paymentMethodOrder: ['card', 'amazon_pay', 'crypto'],
              fields: {
                billingDetails: 'auto'
              }
            }}
          />
        </div>
      </form>
    </div>
  );
}
