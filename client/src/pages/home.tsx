import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/product/product-card";
import { Product } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: featuredProducts, isLoading: featuredLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/featured"],
  });

  if (isLoading || featuredLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-amazon-gray min-h-screen">
      {/* Amazon-style Hero Banner */}
      <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-white">
            <h1 className="text-4xl font-bold mb-4 text-white drop-shadow-lg">Shop the latest deals</h1>
            <p className="text-xl mb-6 text-gray-100 drop-shadow-md">Great deals on electronics, accessories, and more</p>
            <div className="flex items-center space-x-8">
              <div className="text-sm text-white">
                <div className="font-semibold">FREE Delivery</div>
                <div className="text-gray-200">on orders over $25</div>
              </div>
              <div className="text-sm text-white">
                <div className="font-semibold">Easy Returns</div>
                <div className="text-gray-200">30-day return policy</div>
              </div>
              <div className="text-sm text-white">
                <div className="font-semibold">Secure Payments</div>
                <div className="text-gray-200">Multiple payment options</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Products */}
        {featuredProducts && featuredProducts.length > 0 && (
          <div className="mb-12">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b border-gray-200 pb-4">
                Today's Deals & Featured Products
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* All Products */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b border-gray-200 pb-4">
            All Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
