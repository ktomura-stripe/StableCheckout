import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, Truck } from "lucide-react";
import { Order, OrderItem, Product } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

type OrderWithItems = Order & { items: (OrderItem & { product: Product })[] };

export default function Confirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const [location] = useLocation();
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);

  // Check for Stripe redirect parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const paymentIntent = urlParams.get('payment_intent');
    const paymentIntentClientSecret = urlParams.get('payment_intent_client_secret');
    const redirectStatus = urlParams.get('redirect_status');

    if (paymentIntent && redirectStatus) {
      setPaymentStatus(redirectStatus);
      // If we have a successful payment but no order ID, create the order
      if (redirectStatus === 'succeeded' && !orderId) {
        createOrderFromPayment(paymentIntent);
      }
    }
  }, [orderId]);

  const createOrderFromPayment = async (paymentIntentId: string) => {
    try {
      // Get cart items from localStorage
      const sessionId = localStorage.getItem("cart-session-id");
      const cartResponse = await apiRequest("GET", `/api/cart?sessionId=${sessionId}`);
      const cartItems = await cartResponse.json();

      if (cartItems.length > 0) {
        const total = cartItems.reduce((sum: number, item: any) => sum + (parseFloat(item.product.price) * item.quantity), 0) * 1.0825;
        
        // Determine payment method based on URL parameters
        // If redirected from crypto payment, it would typically have specific parameters
        const urlParams = new URLSearchParams(window.location.search);
        const source = urlParams.get('source');
        const paymentMethodType = urlParams.get('payment_method_type');
        let paymentMethod = "Card"; // Default to Card
        
        // Check for specific payment method types
        if (source === 'crypto' || window.location.href.includes('crypto') || paymentMethodType === 'crypto') {
          paymentMethod = "USDC";
        } else if (paymentMethodType === 'amazon_pay' || source === 'amazon_pay') {
          paymentMethod = "Amazon Pay";
        }
        
        const orderData = {
          total: total.toFixed(2),
          subtotal: (total / 1.0825).toFixed(2),
          tax: (total * 0.0825).toFixed(2),
          shipping: "0.00",
          paymentMethod: paymentMethod,
          paymentIntentId,
          shippingAddress: "John Smith\n123 Tech Street\nSan Francisco, CA 94105\nUnited States",
          billingAddress: "John Smith\n123 Tech Street\nSan Francisco, CA 94105\nUnited States",
          sessionId,
          items: cartItems.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        };

        const response = await apiRequest("POST", "/api/orders", orderData);
        const order = await response.json();
        
        // Update URL to include order ID
        window.history.replaceState({}, '', `/confirmation/${order.id}`);
      }
    } catch (error) {
      console.error('Error creating order from payment:', error);
    }
  };

  const { data: order, isLoading } = useQuery<OrderWithItems>({
    queryKey: ["/api/orders", orderId],
    enabled: !!orderId,
  });

  useEffect(() => {
    // Clear any cart data from localStorage after successful order
    if (orderId || paymentStatus === 'succeeded') {
      localStorage.removeItem("cart-storage");
    }
  }, [orderId, paymentStatus]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-amazon-orange border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h1>
        <Link href="/">
          <Button className="bg-amazon-orange hover:bg-amazon-orange/90">
            Return to Home
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <header className="bg-amazon-blue shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-white text-xl font-bold">amazon</h1>
              <span className="text-gray-300 text-sm">Order Confirmation</span>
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
              <div className="flex items-center text-amazon-orange">
                <div className="w-6 h-6 bg-amazon-orange rounded-full flex items-center justify-center text-white text-xs font-bold mr-2">3</div>
                <span className="font-medium">Confirmation</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Success Message */}
        <Card className="mb-8 border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
              <div>
                <h1 className="text-2xl font-bold text-green-900">Order Confirmed!</h1>
                <p className="text-green-700">Thank you for your purchase. Your order has been successfully processed.</p>
                <p className="text-sm text-green-600 mt-1">Order ID: #{order.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Order Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span>Order Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.items.map((item) => (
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
                        <span className="font-medium">${parseFloat(item.price).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Truck className="h-5 w-5" />
                  <span>Shipping Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-medium">Delivery Address:</p>
                  <div className="text-sm text-gray-600">
                    {order.shippingAddress.split('\n').map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <div className="flex items-center">
                      <Truck className="h-4 w-4 text-blue-600 mr-2" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">FREE One-Day Delivery</p>
                        <p className="text-xs text-blue-700">Expected delivery: Tomorrow</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>${parseFloat(order.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping:</span>
                    <span className="text-green-600">
                      {parseFloat(order.shipping) === 0 ? "FREE" : `$${parseFloat(order.shipping).toFixed(2)}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax:</span>
                    <span>${parseFloat(order.tax).toFixed(2)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total:</span>
                      <span className="text-amazon-orange">${parseFloat(order.total).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <div className="text-sm">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="ml-2 capitalize">{order.paymentMethod}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Order Status:</span>
                    <span className="ml-2 capitalize text-green-600">{order.status}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-2">
                  <Link href="/">
                    <Button className="w-full bg-amazon-orange hover:bg-amazon-orange/90">
                      Continue Shopping
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full">
                    Track Order
                  </Button>
                </div>

                {/* Security Badges */}
                <div className="pt-4 text-center">
                  <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center">
                      <i className="fas fa-shield-alt mr-1"></i>
                      <span>SSL Secured</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fas fa-undo mr-1"></i>
                      <span>30-day returns</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
