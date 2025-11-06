
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { CustomerCard } from "@/components/CustomerCard";
import { AddCustomerDialog } from "@/components/AddCustomerDialog";
import { useData } from "@/context/DataContext";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const Customers = () => {
  const { customers, addCustomer } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  
  const handleAddCustomer = (customer: any) => {
    addCustomer(customer);
    toast.success("Customer added successfully!");
  };
  
  const filteredCustomers = customers.filter(customer => 
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.contact.includes(searchQuery) ||
    customer.address.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-water-800 mb-1">Customers</h1>
            <p className="text-water-600">Manage your water supply customers</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <AddCustomerDialog onAddCustomer={handleAddCustomer} />
          </motion.div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative w-full max-w-md mx-auto sm:mx-0"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-water-400" size={18} />
          <Input
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white bg-opacity-80 backdrop-blur-sm border-water-200"
          />
        </motion.div>
        
        {filteredCustomers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustomers.map((customer, index) => (
              <motion.div
                key={customer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
              >
                <CustomerCard 
                  customer={customer} 
                  onClick={() => toast.info(`Viewing ${customer.name}'s details`)}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="text-center py-12"
          >
            <p className="text-water-600">
              {searchQuery ? "No customers found matching your search" : "No customers yet. Add your first customer!"}
            </p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default Customers;
