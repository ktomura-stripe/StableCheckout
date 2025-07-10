import { useState } from "react";
import { useLocation } from "wouter";
import { useStripe, useElements, PaymentElement } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Wallet, Link as LinkIcon, Check } from "lucide-react";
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
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();
  
  const stripe = useStripe();
  const elements = useElements();

  const handleWalletConnect = async () => {
    setIsConnecting(true);
    
    // Simulate wallet connection
    setTimeout(() => {
      setIsWalletConnected(true);
      setIsConnecting(false);
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been successfully connected",
      });
    }, 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    onProcessingChange(true);

    try {
      if (paymentMethod === "card") {
        // Process Stripe payment
        const { error } = await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/confirmation`,
          },
          redirect: "if_required",
        });

        if (error) {
          throw new Error(error.message);
        }
      }

      // Create order
      const orderData = {
        total: total.toFixed(2),
        subtotal: (total / 1.0825).toFixed(2), // Remove tax to get subtotal
        tax: (total * 0.0825).toFixed(2),
        shipping: "0.00",
        paymentMethod,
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
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Credit/Debit Card */}
        <div className={`border border-gray-200 rounded-lg p-4 hover:border-amazon-orange transition-colors cursor-pointer ${
          paymentMethod === "card" ? "border-amazon-orange ring-1 ring-amazon-orange" : ""
        }`}>
          <label className="flex items-start cursor-pointer">
            <input 
              type="radio" 
              name="payment-method" 
              value="card" 
              className="mt-1 mr-3"
              checked={paymentMethod === "card"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <CreditCard className="text-gray-600 mr-2 h-5 w-5" />
                <span className="font-medium">Credit or debit card</span>
                <div className="ml-auto flex space-x-1">
                  <i className="fab fa-cc-visa text-blue-600"></i>
                  <i className="fab fa-cc-mastercard text-red-500"></i>
                  <i className="fab fa-cc-amex text-blue-500"></i>
                </div>
              </div>
              
              {paymentMethod === "card" && (
                <div className="mt-3">
                  <PaymentElement />
                </div>
              )}
            </div>
          </label>
        </div>

        {/* Stablecoin Wallet Payment */}
        <div className={`border border-gray-200 rounded-lg p-4 hover:border-amazon-orange transition-colors cursor-pointer bg-gradient-to-r from-blue-50 to-indigo-50 ${
          paymentMethod === "stablecoin" ? "border-amazon-orange ring-1 ring-amazon-orange" : ""
        }`}>
          <label className="flex items-start cursor-pointer">
            <input 
              type="radio" 
              name="payment-method" 
              value="stablecoin" 
              className="mt-1 mr-3"
              checked={paymentMethod === "stablecoin"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <Wallet className="text-indigo-600 mr-2 h-5 w-5" />
                  <span className="font-medium">Pay with Stablecoin</span>
                  <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">
                    0% Fees
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">U</span>
                    </div>
                    <span className="text-sm text-gray-600">USDC</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">T</span>
                    </div>
                    <span className="text-sm text-gray-600">USDT</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">Fast, secure payments using your stablecoin wallet. No additional fees.</p>
              
              {paymentMethod === "stablecoin" && (
                <div className="space-y-3">
                  {isWalletConnected && (
                    <>
                      <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md">
                        <div className="flex items-center">
                          <Wallet className="text-indigo-600 mr-2 h-4 w-4" />
                          <span className="text-sm font-medium">MetaMask Wallet</span>
                        </div>
                        <span className="text-xs text-green-600 font-medium">Connected</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-white border border-gray-200 rounded-md">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">USDC Balance</span>
                            <span className="text-sm text-gray-600">$1,247.89</span>
                          </div>
                        </div>
                        <div className="p-3 bg-white border border-gray-200 rounded-md">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">USDT Balance</span>
                            <span className="text-sm text-gray-600">$892.34</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex items-center">
                          <i className="fas fa-info-circle text-blue-600 mr-2"></i>
                          <span className="text-sm text-blue-800">Payment will be processed instantly on-chain</span>
                        </div>
                      </div>
                    </>
                  )}

                  {!isWalletConnected && (
                    <Button 
                      type="button"
                      onClick={handleWalletConnect}
                      disabled={isConnecting}
                      className="w-full bg-indigo-600 text-white hover:bg-indigo-700 font-medium"
                    >
                      {isConnecting ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <LinkIcon className="mr-2 h-4 w-4" />
                          Connect Wallet
                        </>
                      )}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </label>
        </div>

        {/* PayPal */}
        <div className={`border border-gray-200 rounded-lg p-4 hover:border-amazon-orange transition-colors cursor-pointer ${
          paymentMethod === "paypal" ? "border-amazon-orange ring-1 ring-amazon-orange" : ""
        }`}>
          <label className="flex items-center cursor-pointer">
            <input 
              type="radio" 
              name="payment-method" 
              value="paypal" 
              className="mr-3"
              checked={paymentMethod === "paypal"}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            <i className="fab fa-paypal text-blue-600 mr-2"></i>
            <span className="font-medium">PayPal</span>
          </label>
        </div>
      </form>
    </div>
  );
}
