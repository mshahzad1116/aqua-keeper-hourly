
import { Customer } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { User, Phone, MapPin, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface CustomerCardProps {
  customer: Customer;
  onClick?: () => void;
}

export function CustomerCard({ customer, onClick }: CustomerCardProps) {
  const navigate = useNavigate();
  
  const handleClick = () => {
    // Call the onClick handler if provided
    if (onClick) {
      onClick();
    }
    // Navigate to the customer details page
    navigate(`/customers/${customer.id}`);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -5 }}
    >
      <Card 
        className="overflow-hidden h-full cursor-pointer glass-card border-water-200"
        onClick={handleClick}
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <h3 className="text-lg font-semibold text-water-800 mb-4">{customer.name}</h3>
            <div className="h-8 w-8 rounded-full bg-water-100 flex items-center justify-center text-water-600">
              <User size={16} />
            </div>
          </div>
          
          <div className="space-y-3 mt-2">
            <div className="flex items-center text-sm text-water-700">
              <Phone size={14} className="mr-2 text-water-500" />
              <span>{customer.contact}</span>
            </div>
            
            <div className="flex items-start text-sm text-water-700">
              <MapPin size={14} className="mr-2 mt-1 flex-shrink-0 text-water-500" />
              <span className="line-clamp-2">{customer.address}</span>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="bg-water-50 px-6 py-3 border-t border-water-100">
          <div className="flex items-center text-xs text-water-600">
            <Calendar size={12} className="mr-1" />
            <span>Added: {formatDate(customer.createdAt)}</span>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
