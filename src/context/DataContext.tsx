
import React, { createContext, useContext, useState, useEffect } from "react";
import { Customer, WaterRecord } from "@/types";
import { generateId } from "@/lib/utils";
import { mysqlService } from "@/services/mysqlService";
import { toast } from "sonner";

interface DataContextType {
  customers: Customer[];
  records: WaterRecord[];
  addCustomer: (customer: Customer) => void;
  addRecord: (record: WaterRecord) => void;
  updateRecord: (record: WaterRecord) => void;
  deleteRecord: (id: string) => void;
  deleteCustomer: (id: string) => void;
  getCustomerById: (id: string) => Customer | undefined;
  getCustomerRecords: (customerId: string) => WaterRecord[];
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [records, setRecords] = useState<WaterRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        // Load data from our service
        const dbCustomers = await mysqlService.getAllCustomers();
        const dbRecords = await mysqlService.getAllRecords();
        
        setCustomers(dbCustomers);
        setRecords(dbRecords);
        toast.success("Data loaded successfully");
      } catch (error) {
        console.error("Failed to load data:", error);
        toast.error("Failed to load data");
      } finally {
        setIsLoading(false);
      }
    }
    
    loadData();
  }, []);

  const addCustomer = async (customer: Customer) => {
    try {
      const newCustomer = { 
        ...customer, 
        id: customer.id || generateId(),
        createdAt: customer.createdAt || new Date()
      };
      
      // Add to service
      await mysqlService.addCustomer(newCustomer);
      
      // Update state
      setCustomers((prev) => [...prev, newCustomer]);
      toast.success("Customer added successfully");
    } catch (error) {
      console.error("Failed to add customer:", error);
      toast.error("Failed to add customer");
    }
  };

  const addRecord = async (record: WaterRecord) => {
    try {
      const newRecord = { 
        ...record, 
        id: record.id || generateId()
      };
      
      // Add to service
      await mysqlService.addRecord(newRecord);
      
      // Update state
      setRecords((prev) => [...prev, newRecord]);
      toast.success("Water record added successfully");
    } catch (error) {
      console.error("Failed to add record:", error);
      toast.error("Failed to add water record");
    }
  };

  const updateRecord = async (record: WaterRecord) => {
    try {
      // Update in service
      await mysqlService.updateRecord(record);
      
      // Update state
      setRecords((prev) => 
        prev.map((r) => (r.id === record.id ? record : r))
      );
      
      toast.success("Record updated successfully");
    } catch (error) {
      console.error("Failed to update record:", error);
      toast.error("Failed to update record");
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      // Delete from service
      await mysqlService.deleteRecord(id);
      
      // Update state
      setRecords((prev) => prev.filter((record) => record.id !== id));
      
      toast.success("Record deleted successfully");
    } catch (error) {
      console.error("Failed to delete record:", error);
      toast.error("Failed to delete record");
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      // Delete from service
      await mysqlService.deleteCustomer(id);
      
      // Update state
      setCustomers((prev) => prev.filter(customer => customer.id !== id));
      setRecords((prev) => prev.filter(record => record.customerId !== id));
      
      toast.success("Customer deleted successfully");
    } catch (error) {
      console.error("Failed to delete customer:", error);
      toast.error("Failed to delete customer");
    }
  };

  const getCustomerById = (id: string) => {
    return customers.find(customer => customer.id === id);
  };

  const getCustomerRecords = (customerId: string) => {
    return records.filter(record => record.customerId === customerId);
  };

  return (
    <DataContext.Provider value={{ 
      customers, 
      records, 
      addCustomer, 
      addRecord,
      updateRecord,
      deleteRecord,
      deleteCustomer,
      getCustomerById, 
      getCustomerRecords,
      isLoading
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};
