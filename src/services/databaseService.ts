
import { Customer, WaterRecord } from "@/types";
import { generateId } from "@/lib/utils";

// In a browser environment, we'll use IndexedDB for storage
// since SQLite requires Node.js or Tauri/Electron

class DatabaseService {
  private dbName = "water-management-db";
  private db: IDBDatabase | null = null;
  private initialized = false;

  constructor() {
    this.initDatabase();
  }

  private initDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.initialized && this.db) {
        resolve();
        return;
      }

      const request = indexedDB.open(this.dbName, 1);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create customers store
        if (!db.objectStoreNames.contains("customers")) {
          const customerStore = db.createObjectStore("customers", { keyPath: "id" });
          customerStore.createIndex("name", "name", { unique: false });
        }
        
        // Create records store
        if (!db.objectStoreNames.contains("records")) {
          const recordStore = db.createObjectStore("records", { keyPath: "id" });
          recordStore.createIndex("customerId", "customerId", { unique: false });
          recordStore.createIndex("timestamp", "timestamp", { unique: false });
        }
      };

      request.onsuccess = (event) => {
        this.db = (event.target as IDBOpenDBRequest).result;
        this.initialized = true;
        console.log("Database initialized successfully");
        resolve();
      };

      request.onerror = (event) => {
        console.error("Database initialization error:", (event.target as IDBOpenDBRequest).error);
        reject((event.target as IDBOpenDBRequest).error);
      };
    });
  }

  // Customer methods
  async getAllCustomers(): Promise<Customer[]> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("customers", "readonly");
      const store = transaction.objectStore("customers");
      const request = store.getAll();

      request.onsuccess = () => {
        const customers = request.result.map(customer => ({
          ...customer,
          createdAt: new Date(customer.createdAt)
        }));
        resolve(customers);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async getCustomerCount(): Promise<number> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("customers", "readonly");
      const store = transaction.objectStore("customers");
      const countRequest = store.count();

      countRequest.onsuccess = () => {
        resolve(countRequest.result);
      };

      countRequest.onerror = () => {
        reject(countRequest.error);
      };
    });
  }

  async addCustomer(customer: Customer): Promise<Customer> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const newCustomer = {
        ...customer,
        id: customer.id || generateId(),
      };

      const transaction = this.db.transaction("customers", "readwrite");
      const store = transaction.objectStore("customers");
      const request = store.add(newCustomer);

      request.onsuccess = () => {
        resolve(newCustomer);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async deleteCustomer(id: string): Promise<void> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("customers", "readwrite");
      const store = transaction.objectStore("customers");
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  // Record methods
  async getAllRecords(): Promise<WaterRecord[]> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("records", "readonly");
      const store = transaction.objectStore("records");
      const request = store.getAll();

      request.onsuccess = () => {
        const records = request.result.map(record => ({
          ...record,
          timestamp: new Date(record.timestamp)
        }));
        resolve(records);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async getRecordCount(): Promise<number> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("records", "readonly");
      const store = transaction.objectStore("records");
      const countRequest = store.count();

      countRequest.onsuccess = () => {
        resolve(countRequest.result);
      };

      countRequest.onerror = () => {
        reject(countRequest.error);
      };
    });
  }

  async addRecord(record: WaterRecord): Promise<WaterRecord> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const newRecord = {
        ...record,
        id: record.id || generateId(),
      };

      const transaction = this.db.transaction("records", "readwrite");
      const store = transaction.objectStore("records");
      const request = store.add(newRecord);

      request.onsuccess = () => {
        resolve(newRecord);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  async deleteRecordsByCustomerId(customerId: string): Promise<void> {
    await this.initDatabase();
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject("Database not initialized");
        return;
      }

      const transaction = this.db.transaction("records", "readwrite");
      const store = transaction.objectStore("records");
      const index = store.index("customerId");
      const request = index.openCursor(IDBKeyRange.only(customerId));

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }
}

export const databaseService = new DatabaseService();
