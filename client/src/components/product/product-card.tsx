import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";
import { Product } from "@shared/schema";
import { useCart } from "@/components/cart/cart-context";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 border border-gray-200 bg-white h-full flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        {/* Product Image */}
        <div className="aspect-square mb-3 overflow-hidden rounded-lg bg-gray-50 border border-gray-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        
        {/* Product Info - flex-grow to push button to bottom */}
        <div className="flex flex-col flex-grow space-y-2">
          {/* Product Name - Fixed height for consistency */}
          <h3 className="font-medium text-gray-900 line-clamp-2 min-h-[2.5rem] text-sm leading-tight">
            {product.name}
          </h3>
          
          {/* Rating */}
          <div className="flex items-center space-x-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star 
                key={i} 
                className={`h-3.5 w-3.5 ${i < 4 ? "text-amazon-orange fill-current" : "text-gray-300"}`} 
              />
            ))}
            <span className="text-xs text-blue-600 ml-1 hover:text-amazon-orange cursor-pointer">(127)</span>
          </div>
          
          {/* Price and Badge */}
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-red-600">${product.price}</span>
              {product.featured && (
                <Badge variant="secondary" className="bg-amazon-orange text-white text-xs w-fit mt-1">
                  #1 Best Seller
                </Badge>
              )}
            </div>
          </div>
          
          {/* Stock and Shipping */}
          <div className="text-xs text-gray-600 space-y-1">
            <div className={product.inventory > 10 ? "text-green-700" : "text-red-600"}>
              {product.inventory > 10 ? "In Stock" : `Only ${product.inventory} left in stock`}
            </div>
            <div className="text-gray-500">FREE delivery tomorrow</div>
          </div>
          
          {/* Add to Cart Button - Always at bottom */}
          <div className="mt-auto pt-3">
            <Button 
              onClick={() => addToCart(product.id)}
              className="w-full bg-amazon-orange hover:bg-amazon-orange/90 text-black font-medium text-sm py-2 rounded-full shadow-sm"
              disabled={product.inventory === 0}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {product.inventory === 0 ? "Currently unavailable" : "Add to Cart"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
