
import { useState } from "react";
import { Layout } from "@/components/Layout";
import { WaterEntry } from "@/components/WaterEntry";
import { WaterChart } from "@/components/WaterChart";
import { Period } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Droplet, Users, CreditCard } from "lucide-react";
import { motion } from "framer-motion";
import { useData } from "@/context/DataContext";

const Index = () => {
  const { customers, records, addRecord } = useData();
  const [chartPeriod, setChartPeriod] = useState<Period>('week');
  
  // Calculate total stats
  //const totalRevenue = records.reduce((sum, record) => sum + record.totalAmount, 0);
  const totalRevenue = records.reduce((sum, record) => sum + record.remainingAmount, 0);
  const totalHours = records.reduce((sum, record) => sum + record.hours, 0);

  // Get the customer name for the most recent record
  const getLatestCustomerName = () => {
    if (records.length === 0) return "No customer";
    const latestRecord = [...records].sort((a, b) => 
      b.timestamp.getTime() - a.timestamp.getTime()
    )[0];
    const customer = customers.find(c => c.id === latestRecord.customerId);
    return customer ? customer.name : "Unknown";
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <h1 className="text-3xl font-bold text-water-800 mb-1">Water Management Dashboard</h1>
          <p className="text-water-600 mb-6">Monitor water supply and customer data</p>
        </motion.div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <Card className="glass-card border-water-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-water-600">
                  Amount Receivable 
                </CardTitle>
                <CreditCard className="h-4 w-4 text-water-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-water-800">
                  {formatCurrency(totalRevenue)}
                </div>
                <p className="text-xs text-water-600 mt-1">
                  From {records.length} records
                </p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <Card className="glass-card border-water-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-water-600">
                  Total Water Supply
                </CardTitle>
                <Droplet className="h-4 w-4 text-water-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-water-800">
                  {totalHours.toFixed(1)} hours
                </div>
                <p className="text-xs text-water-600 mt-1">
                  Latest Customer: <span className="text-water-700 font-medium">{getLatestCustomerName()}</span>
                </p>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
          >
            <Card className="glass-card border-water-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-water-600">
                  Active Customers
                </CardTitle>
                <Users className="h-4 w-4 text-water-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-water-800">
                  {customers.length}
                </div>
                <p className="text-xs text-water-600 mt-1">
                  Registered in system
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Chart and Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.5 }}
            className="space-y-6"
          >
            <WaterChart 
              records={records} 
              customers={customers} 
              period={chartPeriod}
              onPeriodChange={setChartPeriod}
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
          >
            <WaterEntry 
              customers={customers} 
              onAddRecord={addRecord} 
            />
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
