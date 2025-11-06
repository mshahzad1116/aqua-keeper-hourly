
import { useMemo } from "react";
import { WaterRecord, Customer, Period } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  Legend
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface WaterChartProps {
  records: WaterRecord[];
  customers: Customer[];
  period: Period;
  onPeriodChange: (period: Period) => void;
}

export function WaterChart({ records, customers, period, onPeriodChange }: WaterChartProps) {
  const getCustomerName = (id: string): string => {
    const customer = customers.find(c => c.id === id);
    return customer ? customer.name : "Unknown";
  };
  
  const chartData = useMemo(() => {
    // Filter records based on the selected period
    const now = new Date();
    let filteredRecords = [...records];
    
    if (period === 'day') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      filteredRecords = records.filter(r => r.timestamp >= today);
    } else if (period === 'week') {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      filteredRecords = records.filter(r => r.timestamp >= lastWeek);
    } else if (period === 'month') {
      const lastMonth = new Date(now);
      lastMonth.setMonth(now.getMonth() - 1);
      filteredRecords = records.filter(r => r.timestamp >= lastMonth);
    }
    
    // Group by customer
    const groupedByCustomer = filteredRecords.reduce<Record<string, number>>((acc, record) => {
      const customerId = record.customerId;
      if (!acc[customerId]) {
        acc[customerId] = 0;
      }
      acc[customerId] += record.totalAmount;
      return acc;
    }, {});
    
    // Convert to chart data format
    return Object.entries(groupedByCustomer).map(([customerId, amount]) => ({
      customerId,
      customerName: getCustomerName(customerId),
      amount
    }));
  }, [records, customers, period]);
  
  const COLORS = ['#0284c7', '#0369a1', '#075985', '#0c4a6e', '#7dd3fc'];
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Water Supply Revenue</CardTitle>
        <Select value={period} onValueChange={(value) => onPeriodChange(value as Period)}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      
      <CardContent className="pt-4">
        <div className="h-[300px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f9ff" />
                <XAxis 
                  dataKey="customerName" 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: '#e0f2fe' }}
                />
                <YAxis 
                  tickFormatter={(value) => `Rs.${value}`}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: '#e0f2fe' }}
                />
                <Tooltip 
                  formatter={(value) => [formatCurrency(value as number), "Revenue"]}
                  contentStyle={{ 
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                    border: "none"
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="amount" 
                  name="Revenue" 
                  radius={[4, 4, 0, 0]}
                >
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-water-500">
              No data available for the selected period
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
