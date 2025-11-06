
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Customer, WaterRecord } from "@/types";

// Helper function to format hours and minutes
const formatDuration = (hours: number) => {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h ${minutes}m`;
};

export const exportRecordsToPdf = (
  records: WaterRecord[],
  customers: Customer[],
  title: string = "Water Supply Records"
) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(18);
  doc.text(title, 14, 22);
  
  // Add date
  doc.setFontSize(11);
  doc.text(`Generated on ${formatDate(new Date())}`, 14, 30);
  
  // Calculate summary data
  const summaryData = records.reduce(
    (acc, record) => {
      return {
        totalHours: acc.totalHours + record.hours,
        totalAmount: acc.totalAmount + record.totalAmount,
        receivedAmount: acc.receivedAmount + (record.receivedAmount || 0),
        remainingAmount: acc.remainingAmount + (record.remainingAmount || record.totalAmount - (record.receivedAmount || 0)),
      };
    },
    {
      totalHours: 0,
      totalAmount: 0,
      receivedAmount: 0,
      remainingAmount: 0,
    }
  );
  
  // Prepare table data
  const tableColumn = [
    "Date", 
    "Customer", 
    "Duration", 
    "Rate", 
    "Total", 
    "Received", 
    "Remaining"
  ];
  
  const tableRows = records.map((record) => {
    const customer = customers.find((c) => c.id === record.customerId);
    const startDate = record.startTime || record.timestamp;
    
    return [
      formatDate(startDate),
      customer?.name || "Unknown",
      formatDuration(record.hours),
      formatCurrency(record.rate),
      formatCurrency(record.totalAmount),
      formatCurrency(record.receivedAmount || 0),
      formatCurrency(record.remainingAmount || record.totalAmount - (record.receivedAmount || 0)),
    ];
  });
  
  // Add summary row
  tableRows.push([
    "",
    "TOTAL",
    formatDuration(summaryData.totalHours),
    "",
    formatCurrency(summaryData.totalAmount),
    formatCurrency(summaryData.receivedAmount),
    formatCurrency(summaryData.remainingAmount),
  ]);
  
  // Generate the PDF table
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [100, 149, 237] },
    footStyles: { fillColor: [240, 248, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [240, 248, 255] },
  });
  
  // Save the PDF
  doc.save(`${title.replace(/\s+/g, "_")}_${formatDate(new Date()).replace(/\//g, "-")}.pdf`);
};
