import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ShippingAddress() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Shipping address</h2>
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
        <div className="flex items-start">
          <MapPin className="text-amazon-orange mt-1 mr-3 h-5 w-5" />
          <div>
            <p className="font-medium text-gray-900">John Smith</p>
            <p className="text-gray-600">123 Tech Street</p>
            <p className="text-gray-600">San Francisco, CA 94105</p>
            <p className="text-gray-600">United States</p>
          </div>
        </div>
        <Button 
          variant="link" 
          className="text-amazon-orange text-sm font-medium mt-2 p-0 h-auto hover:underline"
        >
          Change
        </Button>
      </div>
    </div>
  );
}
