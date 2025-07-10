import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-4">
        <div className="aspect-square mb-4 overflow-hidden rounded-md bg-gray-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
        
        <div className="space-y-2">
          <h3 className="font-medium text-gray-900 line-clamp-2">{product.name}</h3>
          <p className="text-sm text-gray-600 line-clamp-3">{product.description}</p>
          
          {/* Rating */}
          <div className="flex items-center space-x-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star 
                key={i} 
                className={`h-4 w-4 ${i < 4 ? "text-yellow-400 fill-current" : "text-gray-300"}`} 
              />
            ))}
            <span className="text-sm text-gray-500 ml-2">(127)</span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-amazon-orange">${product.price}</span>
              {product.featured && (
                <Badge variant="secondary" className="bg-amazon-orange/10 text-amazon-orange">
                  Featured
                </Badge>
              )}
            </div>
            <span className="text-sm text-gray-500">{product.inventory} in stock</span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        <Button 
          onClick={() => addToCart(product.id)}
          className="w-full bg-amazon-orange hover:bg-amazon-orange/90 text-white"
          disabled={product.inventory === 0}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  );
}
