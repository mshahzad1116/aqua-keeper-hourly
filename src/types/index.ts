
export interface Customer {
  id: string;
  name: string;
  contact: string;
  address?: string;
  createdAt: Date;
}

export interface WaterRecord {
  id: string;
  customerId: string;
  timestamp: Date;  // Legacy field, for backward compatibility
  startTime: Date;  // Start time of water supply
  endTime: Date;    // End time of water supply
  hours: number;    // Duration in hours
  rate: number;
  totalAmount: number;
  receivedAmount: number;
  remainingAmount: number;
  notes?: string;
}

export type Period = 'day' | 'week' | 'month' | 'year';

export interface DataContextType {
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
