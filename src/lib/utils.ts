
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Customer, WaterRecord } from "@/types";
import * as XLSX from 'xlsx';



import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { WaterRecord, Customer } from "@/types";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency in Pakistani Rupees
export function formatCurrency(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

// Calculate total amount based on hours and rate
export function calculateAmount(hours: number, rate: number): number {
  return hours * rate;
}

// Format date for display
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

// Format time for display
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Export records to Excel
declare global {
  interface Window {
    cordova?: any;
  }
}

export async function exportRecordsToExcel(
  records: WaterRecord[],
  customers: Customer[]
) {
  // Prepare data for export
  const exportData = records.map(record => {
    const customer = customers.find(c => c.id === record.customerId);
    const startDate = record.startTime || record.timestamp;
    const endDate =
      record.endTime ||
      new Date(
        record.timestamp.getTime() +
          record.hours * 60 * 60 * 1000
      );

    return {
      'Customer Name': customer?.name || 'Unknown',
      'Start Date': formatDate(startDate),
      'Start Time': formatTime(startDate),
      'End Date': formatDate(endDate),
      'End Time': formatTime(endDate),
      'Hours': record.hours,
      'Rate (Rs.)': record.rate,
      'Total Amount (Rs.)': record.totalAmount,
      'Received Amount (Rs.)': record.receivedAmount || 0,
      'Remaining Amount (Rs.)':
        record.remainingAmount || record.totalAmount,
      'Notes': record.notes || ''
    };
  });

  // Create worksheet + workbook
  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Water Records");

  const fileName = `Water_Records_${formatDate(new Date()).replace(/\//g, "-")}.xlsx`;

  // ✅ If Web → normal download
  if (!Capacitor.isNativePlatform()) {
    XLSX.writeFile(wb, fileName);
    return;
  }

  // ✅ Native Android/iOS → Save to device
  const base64 = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

  await Filesystem.writeFile({
    path: fileName,
    data: base64,
    directory: Directory.Documents,
  });

  // Get full native URI
  const fileUri = await Filesystem.getUri({
    directory: Directory.Documents,
    path: fileName,
  });

  const realPath = fileUri.uri.replace("file://", "");

  // ✅ Open with Excel viewer (or compatible app)
  window.cordova?.plugins?.fileOpener2.open(
    realPath,
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    {
      success: () => console.log("Excel opened"),
      error: (e: any) => console.log("Error opening Excel", e),
    }
  );
}

// Mock data functions for initial development
export function getMockCustomers(): Customer[] {
  return [
    {
      id: "c1",
      name: "Ahmed Khan",
      contact: "0300-1234567",
      address: "House 123, Street 4, Islamabad",
      createdAt: new Date(2023, 5, 15)
    },
    {
      id: "c2",
      name: "Fatima Ali",
      contact: "0321-7654321",
      address: "Apartment 45, Block B, Lahore",
      createdAt: new Date(2023, 6, 22)
    },
    {
      id: "c3",
      name: "Muhammad Rizwan",
      contact: "0333-9876543",
      address: "Shop 7, Main Market, Karachi",
      createdAt: new Date(2023, 7, 10)
    }
  ];
}

export function getMockWaterRecords(): WaterRecord[] {
  return [
    {
      id: "r1",
      customerId: "c1",
      timestamp: new Date(2023, 8, 1, 9, 0),
      startTime: new Date(2023, 8, 1, 9, 0),
      endTime: new Date(2023, 8, 1, 11, 0),
      hours: 2,
      rate: 550, // Updated rate
      totalAmount: 1100, // Updated amount
      receivedAmount: 550, // Updated amount
      remainingAmount: 550, // Updated amount
      notes: "Regular supply"
    },
    {
      id: "r2",
      customerId: "c2",
      timestamp: new Date(2023, 8, 1, 14, 0),
      startTime: new Date(2023, 8, 1, 14, 0),
      endTime: new Date(2023, 8, 1, 17, 0),
      hours: 3,
      rate: 550, // Updated rate
      totalAmount: 1650, // Updated amount
      receivedAmount: 1100, // Updated amount
      remainingAmount: 550, // Updated amount
      notes: "Extended hours due to shortage"
    },
    {
      id: "r3",
      customerId: "c3",
      timestamp: new Date(2023, 8, 2, 10, 0),
      startTime: new Date(2023, 8, 2, 10, 0),
      endTime: new Date(2023, 8, 2, 11, 0),
      hours: 1,
      rate: 550, // Updated rate
      totalAmount: 550, // Updated amount
      receivedAmount: 0,
      remainingAmount: 550, // Updated amount
      notes: "Short supply"
    },
    {
      id: "r4",
      customerId: "c1",
      timestamp: new Date(2023, 8, 3, 9, 0),
      startTime: new Date(2023, 8, 3, 9, 0),
      endTime: new Date(2023, 8, 3, 11, 0),
      hours: 2,
      rate: 550, // Updated rate
      totalAmount: 1100, // Updated amount
      receivedAmount: 0,
      remainingAmount: 1100 // Updated amount
    }
  ];
}
