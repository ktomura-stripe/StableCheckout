import { Link, useLocation } from "wouter";
import { ShoppingCart, User, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useCart } from "@/components/cart/cart-context";

export default function Header() {
  const [location] = useLocation();
  const { cartItems } = useCart();
  
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="bg-amazon-blue sticky top-0 z-40">
      {/* Main Header */}
      <div className="border-b border-amazon-light-blue">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center cursor-pointer group">
                <span className="text-white text-2xl font-bold tracking-tight">amazon</span>
                <span className="text-amazon-orange text-lg ml-1">.com</span>
              </div>
            </Link>

            {/* Search Bar */}
            <div className="flex-1 max-w-2xl mx-8 hidden md:block">
              <div className="relative flex">
                <div className="flex">
                  <select className="bg-gray-200 border-0 px-3 py-2 text-sm text-gray-700 rounded-l-md">
                    <option>All</option>
                    <option>Electronics</option>
                    <option>Accessories</option>
                    <option>Office</option>
                  </select>
                </div>
                <Input 
                  placeholder="Search products" 
                  className="flex-1 border-0 rounded-none py-2"
                />
                <Button className="bg-amazon-orange hover:bg-amazon-orange/90 text-black border-0 rounded-r-md px-4">
                  <Search className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center space-x-6">
              {/* Location */}
              <div className="hidden lg:flex items-center text-white text-sm cursor-pointer hover:border border-white p-1">
                <MapPin className="h-4 w-4 mr-1" />
                <div>
                  <div className="text-xs text-gray-300">Deliver to</div>
                  <div className="font-semibold">United States</div>
                </div>
              </div>

              {/* Account */}
              <div className="flex items-center text-white text-sm cursor-pointer hover:border border-white p-1">
                <User className="h-4 w-4 mr-1" />
                <div>
                  <div className="text-xs text-gray-300">Hello, sign in</div>
                  <div className="font-semibold">Account & Lists</div>
                </div>
              </div>

              {/* Cart */}
              <Link href="/cart">
                <div className="flex items-center text-white cursor-pointer hover:border border-white p-1 relative">
                  <div className="relative">
                    <ShoppingCart className="h-8 w-8" />
                    {cartItemCount > 0 && (
                      <Badge 
                        variant="destructive" 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-amazon-orange text-black font-bold"
                      >
                        {cartItemCount}
                      </Badge>
                    )}
                  </div>
                  <div className="ml-2">
                    <div className="text-xs text-gray-300">Cart</div>
                    <div className="font-semibold">{cartItemCount}</div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="bg-amazon-light-blue">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-10 space-x-6 text-white text-sm">
            <div className="font-semibold hover:border border-white p-1 cursor-pointer">All</div>
            <div className="hover:border border-white p-1 cursor-pointer">Today's Deals</div>
            <div className="hover:border border-white p-1 cursor-pointer">Customer Service</div>
            <div className="hover:border border-white p-1 cursor-pointer">Registry</div>
            <div className="hover:border border-white p-1 cursor-pointer">Gift Cards</div>
            <div className="hover:border border-white p-1 cursor-pointer">Sell</div>
          </div>
        </div>
      </div>
    </header>
  );
}
