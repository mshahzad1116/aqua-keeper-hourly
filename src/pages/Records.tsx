import { useState, useMemo, useRef } from "react";
import { Layout } from "@/components/Layout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, formatTime, formatCurrency, exportRecordsToExcel } from "@/lib/utils";
import { useData } from "@/context/DataContext";
import { WaterRecord } from "@/types";
import { Search, CalendarDays, FileDown, FileText, Info, Trash2, X, ArrowUp, ArrowDown } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { EditRecordDialog } from "@/components/EditRecordDialog";
import { exportRecordsToPdf } from "@/lib/pdfUtils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { DateRangePicker } from "@/components/DateRangePicker";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";

// Type for sort configuration
type SortField = 'startDate' | 'duration' | 'total' | 'received' | 'remaining';
type SortDirection = 'asc' | 'desc';

const Records = () => {
  const { records, customers, updateRecord, deleteRecord } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: undefined,
    to: undefined,
  });
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  
  // Updated default sort direction to 'asc'
  const [sortField, setSortField] = useState<SortField>('startDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  
  const handleExport = () => {
    try {
      exportRecordsToExcel(filteredRecords, customers);
      toast.success("Records exported successfully!");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Failed to export records. Please try again.");
    }
  };

  const handleExportPdf = () => {
    try {
      exportRecordsToPdf(filteredRecords, customers, "Water Supply Records");
      toast.success("PDF exported successfully!");
    } catch (error) {
      console.error("PDF export failed:", error);
      toast.error("Failed to export PDF. Please try again.");
    }
  };

  const handleDelete = () => {
    if (recordToDelete) {
      deleteRecord(recordToDelete);
      setRecordToDelete(null);
    }
  };
  
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if clicking the same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new field and default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const customer = customers.find((c) => c.id === record.customerId);
      const customerName = customer ? customer.name.toLowerCase() : "";
      
      const matchesSearch = !searchQuery || 
        customerName.includes(searchQuery.toLowerCase()) ||
        record.notes?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const recordStartDate = record.startTime || record.timestamp;
      const recordEndDate = record.endTime || new Date(record.timestamp.getTime() + record.hours * 60 * 60 * 1000);
      
      const matchesDateRange = 
        (!dateRange?.from || recordStartDate >= dateRange.from) && 
        (!dateRange?.to || recordStartDate <= addDays(dateRange.to, 1)); // Include the end date
      
      return matchesSearch && matchesDateRange;
    });
  }, [records, customers, searchQuery, dateRange]);
  
  const sortedRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      // Define sorting logic for each field
      switch (sortField) {
        case 'startDate':
          const aDate = (a.startTime || a.timestamp).getTime();
          const bDate = (b.startTime || b.timestamp).getTime();
          return sortDirection === 'asc' ? aDate - bDate : bDate - aDate;
          
        case 'duration':
          return sortDirection === 'asc' ? a.hours - b.hours : b.hours - a.hours;
          
        case 'total':
          return sortDirection === 'asc' ? 
            a.totalAmount - b.totalAmount : 
            b.totalAmount - a.totalAmount;
          
        case 'received':
          const aReceived = a.receivedAmount || 0;
          const bReceived = b.receivedAmount || 0;
          return sortDirection === 'asc' ? aReceived - bReceived : bReceived - aReceived;
          
        case 'remaining':
          const aRemaining = a.remainingAmount || (a.totalAmount - (a.receivedAmount || 0));
          const bRemaining = b.remainingAmount || (b.totalAmount - (b.receivedAmount || 0));
          return sortDirection === 'asc' ? aRemaining - bRemaining : bRemaining - aRemaining;
          
        default:
          return 0;
      }
    });
  }, [filteredRecords, sortField, sortDirection]);

  const formatDuration = (hours: number) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours}h ${minutes}m`;
  };
  
  const summaryData = useMemo(() => {
    return sortedRecords.reduce((acc, record) => {
      return {
        totalHours: acc.totalHours + record.hours,
        totalAmount: acc.totalAmount + record.totalAmount,
        receivedAmount: acc.receivedAmount + (record.receivedAmount || 0),
        remainingAmount: acc.remainingAmount + (record.remainingAmount || record.totalAmount - (record.receivedAmount || 0)),
      };
    }, { 
      totalHours: 0, 
      totalAmount: 0, 
      receivedAmount: 0, 
      remainingAmount: 0 
    });
  }, [sortedRecords]);

  const clearDateFilter = () => {
    setDateRange(undefined);
  };
  
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    
    return sortDirection === 'asc' ? 
      <ArrowUp className="ml-1 h-4 w-4 inline" /> : 
      <ArrowDown className="ml-1 h-4 w-4 inline" />;
  };
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-water-800 mb-1">Water Records</h1>
            <p className="text-water-600">View and manage all water supply records</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex gap-2"
          >
            <Button 
              onClick={handleExport}
              variant="outline" 
              className="gap-2 border-water-200 text-water-700"
            >
              <FileDown size={16} />
              Excel
            </Button>
            <Button 
              onClick={handleExportPdf}
              variant="outline" 
              className="gap-2 border-water-200 text-water-700"
            >
              <FileText size={16} />
              PDF
            </Button>
          </motion.div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="relative w-full"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-water-400" size={18} />
            <Input
              placeholder="Search by customer or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white bg-opacity-80 backdrop-blur-sm border-water-200"
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="relative w-full sm:w-auto"
          >
            <div className="flex items-center gap-2">
              <DateRangePicker 
                date={dateRange}
                onDateChange={(range) => setDateRange(range)}
              />
              {(dateRange?.from || dateRange?.to) && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={clearDateFilter} 
                  className="h-9 w-9"
                >
                  <X size={16} />
                </Button>
              )}
            </div>
          </motion.div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <Card className="glass-card border-water-200 overflow-hidden">
            {sortedRecords.length > 0 ? (
              <div className="overflow-x-auto">
                <Table ref={tableRef}>
                  <TableHeader>
                    <TableRow className="bg-water-50 border-water-100">
                      <TableHead 
                        className="cursor-pointer hover:bg-water-100"
                        onClick={() => handleSort('startDate')}
                      >
                        Start Date {renderSortIcon('startDate')}
                      </TableHead>
                      <TableHead>Start Time</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>End Time</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-water-100"
                        onClick={() => handleSort('duration')}
                      >
                        Duration {renderSortIcon('duration')}
                      </TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-water-100"
                        onClick={() => handleSort('total')}
                      >
                        Total {renderSortIcon('total')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-water-100"
                        onClick={() => handleSort('received')}
                      >
                        Received {renderSortIcon('received')}
                      </TableHead>
                      <TableHead 
                        className="cursor-pointer hover:bg-water-100"
                        onClick={() => handleSort('remaining')}
                      >
                        Remaining {renderSortIcon('remaining')}
                      </TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedRecords.map((record) => {
                      const customer = customers.find((c) => c.id === record.customerId);
                      const startDate = record.startTime || record.timestamp;
                      const endDate = record.endTime || new Date(record.timestamp.getTime() + record.hours * 60 * 60 * 1000);
                      
                      return (
                        <TableRow key={record.id} className="border-water-100">
                          <TableCell>{formatDate(startDate)}</TableCell>
                          <TableCell>{formatTime(startDate)}</TableCell>
                          <TableCell>{formatDate(endDate)}</TableCell>
                          <TableCell>{formatTime(endDate)}</TableCell>
                          <TableCell className="font-medium">{customer?.name || "Unknown"}</TableCell>
                          <TableCell>{formatDuration(record.hours)}</TableCell>
                          <TableCell>{formatCurrency(record.rate)}</TableCell>
                          <TableCell className="font-medium">{formatCurrency(record.totalAmount)}</TableCell>
                          <TableCell className="text-green-600">{formatCurrency(record.receivedAmount || 0)}</TableCell>
                          <TableCell className="text-red-600">{formatCurrency(record.remainingAmount || record.totalAmount - (record.receivedAmount || 0))}</TableCell>
                          <TableCell>
                            {record.notes ? record.notes : (
                              <span className="text-water-400 text-xs italic">No notes</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <EditRecordDialog 
                                record={record} 
                                customers={customers} 
                                onUpdate={updateRecord} 
                              />
                              <AlertDialog 
                                open={recordToDelete === record.id} 
                                onOpenChange={(open) => !open && setRecordToDelete(null)}
                              >
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="h-8 gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => setRecordToDelete(record.id)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Record</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this water supply record? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setRecordToDelete(null)}>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete}>
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                  {sortedRecords.length > 0 && (
                    <TableFooter className="bg-water-50 font-medium border-t border-water-200">
                      <TableRow>
                        <TableCell colSpan={5} className="text-right font-bold text-water-800">
                          Summary Totals:
                        </TableCell>
                        <TableCell className="font-bold text-water-800">
                          {formatDuration(summaryData.totalHours)}
                        </TableCell>
                        <TableCell></TableCell>
                        <TableCell className="font-bold text-water-800">
                          {formatCurrency(summaryData.totalAmount)}
                        </TableCell>
                        <TableCell className="font-bold text-green-700">
                          {formatCurrency(summaryData.receivedAmount)}
                        </TableCell>
                        <TableCell className="font-bold text-red-700">
                          {formatCurrency(summaryData.remainingAmount)}
                        </TableCell>
                        <TableCell colSpan={2}></TableCell>
                      </TableRow>
                    </TableFooter>
                  )}
                </Table>
              </div>
            ) : (
              <div className="py-12 text-center">
                <Info className="mx-auto h-10 w-10 text-water-300 mb-3" />
                <p className="text-water-600">
                  {searchQuery || (dateRange?.from || dateRange?.to) ? "No records match your filters" : "No water supply records yet"}
                </p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Records;
