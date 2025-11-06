import { Customer, WaterRecord } from "@/types";
import { getMockCustomers, getMockWaterRecords } from "@/lib/utils";
import { toast } from "sonner";

// const API_BASE_URL = "http://129.154.242.197:449";
const API_BASE_URL = "https://aquakeeper.duckdns.org";

// This service communicates with the MySQL API
class MySQLService {
  // Helper method to calculate hours between two timestamps
  private calculateHours(startTime: Date, endTime: Date): number {
    const diffInMilliseconds = endTime.getTime() - startTime.getTime();
    return diffInMilliseconds / (1000 * 60 * 60);
  }

  async getAllCustomers(): Promise<Customer[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/customers`);
      if (!response.ok) {
        throw new Error(`Failed to Connect to database: ${response.statusText}`);
      }
      const customers = await response.json();
      
      // Convert string dates to Date objects
      return customers.map((customer: any) => ({
        ...customer,
        createdAt: new Date(customer.createdAt)
      }));
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers. Using mock data instead.");
      return getMockCustomers();
    }
  }

  async getAllRecords(): Promise<WaterRecord[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/records`);
      if (!response.ok) {
        throw new Error(`Failed to fetch records: ${response.statusText}`);
      }
      const records = await response.json();
      
      // Convert string dates to Date objects and ensure all required fields
      return records.map((record: any) => ({
        ...record,
        timestamp: new Date(record.timestamp),
        startTime: new Date(record.start_date),
        endTime: new Date(record.end_date),
        receivedAmount: record.receivedAmount || 0,
        remainingAmount: record.remainingAmount || (record.totalAmount - (record.receivedAmount || 0)),
        hours: record.hours || this.calculateHours(
          new Date(record.start_date),
          new Date(record.end_date )
        )
      }));
    } catch (error) {
      console.error("Error fetching records:", error);
      toast.error("Failed to load records. Using mock data instead.");
      
      // Fall back to mock data if API fails
      return getMockWaterRecords().map(record => ({
        ...record,
        receivedAmount: 0,
        remainingAmount: record.totalAmount,
        hours: record.hours || this.calculateHours(
          record.startTime || record.timestamp, 
          record.endTime || new Date(record.timestamp.getTime() + 3600000)
        )
      }));
    }
  }

  async addCustomer(customer: Customer): Promise<Customer> {
    try {
		if (customer.address === undefined) {
      customer.address = '';
    }
      const response = await fetch(`${API_BASE_URL}/api/customers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customer),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to add customer: ${response.statusText}`);
      }
      
      const newCustomer = await response.json();
      return {
        ...newCustomer,
        createdAt: new Date(newCustomer.createdAt)
      };
    } catch (error) {
      console.error("Error adding customer:", error);
      toast.error("Failed to add customer to API");
      // Return the customer anyway as if it worked
      return customer;
    }
  }

  async addRecord(record: WaterRecord): Promise<WaterRecord> {
    // Ensure receivedAmount and remainingAmount are set
    if (record.receivedAmount === undefined) {
      record.receivedAmount = 0;
    }
	if (record.notes === undefined) {
      record.notes = '';
    }
    if (record.remainingAmount === undefined) {
      record.remainingAmount = record.totalAmount - record.receivedAmount;
    }
    
    // Ensure hours is properly calculated if not provided
    if (record.hours === undefined) {
      record.hours = this.calculateHours(record.startTime, record.endTime );
    }
	
	const diffInMs = record.endTime.getTime() - record.startTime.getTime();
	record.minutes = Math.floor((diffInMs % (1000 * 60 * 60)) / (1000 * 60)); 

    
    try {
      const response = await fetch(`${API_BASE_URL}/api/records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...record,
          startTime: record.startTime.toISOString().slice(0,19),
          endTime: record.endTime.toISOString().slice(0,19),
          timestamp: record.timestamp.toISOString().slice(0,19)
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to add record: ${response.statusText}`);
      }
      
      const newRecord = await response.json();
      return {
        ...newRecord,
        timestamp: new Date(newRecord.timestamp),
        startTime: new Date(newRecord.startTime),
        endTime: new Date(newRecord.endTime)
      };
    } catch (error) {
      console.error("Error adding record:", error);
      toast.error("Failed to add record to API");
      // Return the record anyway as if it worked
      return record;
    }
  }

  async updateRecord(record: WaterRecord): Promise<WaterRecord> {
    // Ensure hours is properly set
    if (record.hours === undefined) {
      record.hours = this.calculateHours(
        record.startTime || record.timestamp, 
        record.endTime || new Date(record.timestamp.getTime() + 3600000)
      );
    }
	if (record.notes === undefined) {
      record.notes = '';
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/update_record`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...record,
          startTime: record.startTime.toISOString().slice(0,19),
          endTime: record.endTime.toISOString().slice(0,19),
          timestamp: record.timestamp.toISOString().slice(0,19)
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update record: ${response.statusText}`);
      }
      
      const updatedRecord = await response.json();
      return {
        ...updatedRecord,
        timestamp: new Date(updatedRecord.timestamp),
        startTime: new Date(updatedRecord.startTime),
        endTime: new Date(updatedRecord.endTime)
      };
    } catch (error) {
      console.error("Error updating record:", error);
      toast.error("Failed to update record in API");
      // Return the record anyway as if it worked
      return record;
    }
  }

  async deleteRecord(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/records/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete record: ${response.statusText}`);
      }
    } catch (error) {
      console.error("Error deleting record:", error);
      toast.error("Failed to delete record from API");
    }
  }
  
  async deleteRecordsByCustomerId(customerId: string): Promise<void> {
    if (this.useRealDb) {
      try {
        const response = await fetch(`${this.apiUrl}/api/records/customer/${customerId}`, {
          method: 'DELETE'
        });
        
        if (!response.ok) throw new Error("Failed to delete customer records");
      } catch (error) {
        console.error("Error deleting customer records:", error);
        toast.error("Failed to delete customer records from database");
        throw error;
      }
    } else {
     // await this.simulateNetworkDelay();
     // this.mockRecords = this.mockRecords.filter(record => record.customerId !== customerId);
    }
  }

  async deleteCustomer(id: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/customers/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete customer: ${response.statusText}`);
      }
	  await this.deleteRecordsByCustomerId(id);
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast.error("Failed to delete customer from API");
    }
  }
}

export const mysqlService = new MySQLService();
