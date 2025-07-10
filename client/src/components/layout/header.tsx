import { Link, useLocation } from "wouter";
import { ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/components/cart/cart-context";

export default function Header() {
  const [location] = useLocation();
  const { cartItems } = useCart();
  
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="bg-amazon-blue shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <h1 className="text-white text-2xl font-bold">amazon</h1>
            </div>
          </Link>

          <div className="flex items-center space-x-4">
            <Link href="/cart">
              <Button 
                variant="ghost" 
                className="text-white hover:bg-amazon-light-blue relative"
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                Cart
                {cartItemCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-amazon-orange"
                  >
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </Link>
            
            <Button 
              variant="ghost" 
              className="text-white hover:bg-amazon-light-blue"
            >
              <User className="h-5 w-5 mr-2" />
              Account
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
