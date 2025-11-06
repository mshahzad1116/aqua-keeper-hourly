
import React, { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { Customer } from "@/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowLeft, User, Phone, MapPin, Calendar, Droplet, Trash2, DollarSign } from "lucide-react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Layout } from "@/components/Layout";
import { toast } from "sonner";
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

export function CustomerDetails() {
  const { id } = useParams<{ id: string }>();
  const { getCustomerById, getCustomerRecords, deleteCustomer } = useData();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const customer = getCustomerById(id || "");
  const records = getCustomerRecords(id || "");
  
  // Calculate financial summary
  const financialSummary = useMemo(() => {
    return records.reduce((acc, record) => {
      return {
        totalAmount: acc.totalAmount + record.totalAmount,
        receivedAmount: acc.receivedAmount + (record.receivedAmount || 0),
        remainingAmount: acc.remainingAmount + (record.remainingAmount || record.totalAmount - (record.receivedAmount || 0)),
      };
    }, { 
      totalAmount: 0, 
      receivedAmount: 0, 
      remainingAmount: 0 
    });
  }, [records]);
  
  const handleDelete = () => {
    if (id) {
      deleteCustomer(id);
      toast.success("Customer deleted successfully");
      navigate("/customers");
    }
  };
  
  if (!customer) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate("/customers")}
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Customers
            </Button>
          </div>
          <Card className="p-8 text-center">
            <p className="text-water-600">Customer not found</p>
          </Card>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => navigate("/customers")}
              className="flex items-center gap-2 mb-4"
            >
              <ArrowLeft size={16} />
              Back to Customers
            </Button>
            <h1 className="text-3xl font-bold text-water-800 mb-1">{customer.name}</h1>
            <p className="text-water-600">Customer Details</p>
          </div>
          <div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive" 
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Trash2 size={16} />
                  Delete Customer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete {customer.name} and all their water supply records.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="overflow-hidden lg:col-span-1 border-water-200">
            <CardHeader className="bg-water-50 border-b border-water-100">
              <CardTitle className="text-lg flex items-center gap-2">
                <User size={18} className="text-water-500" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm text-water-500 mb-1">Full Name</p>
                <p className="font-medium">{customer.name}</p>
              </div>
              
              <div>
                <p className="text-sm text-water-500 mb-1">Contact Number</p>
                <p className="font-medium flex items-center gap-2">
                  <Phone size={16} className="text-water-500" />
                  {customer.contact}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-water-500 mb-1">Address</p>
                <p className="font-medium flex items-start gap-2">
                  <MapPin size={16} className="text-water-500 mt-1 flex-shrink-0" />
                  <span>{customer.address}</span>
                </p>
              </div>
              
              <div>
                <p className="text-sm text-water-500 mb-1">Customer Since</p>
                <p className="font-medium flex items-center gap-2">
                  <Calendar size={16} className="text-water-500" />
                  {formatDate(customer.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden lg:col-span-2 border-water-200">
            <CardHeader className="bg-water-50 border-b border-water-100">
              <CardTitle className="text-lg flex items-center gap-2">
                <Droplet size={18} className="text-water-500" />
                Water Supply Records
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {records.length > 0 ? (
                <>
                  <div className="bg-water-50 p-4 rounded-md border border-water-100 mb-4">
                    <div className="text-water-800 font-semibold mb-2 flex items-center gap-2">
                      <DollarSign size={16} className="text-water-500" />
                      Financial Summary
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-white p-3 rounded-md border border-water-100">
                        <p className="text-sm text-water-500">Total Amount</p>
                        <p className="font-bold text-lg text-water-800">{formatCurrency(financialSummary.totalAmount)}</p>
                      </div>
                      <div className="bg-white p-3 rounded-md border border-water-100">
                        <p className="text-sm text-water-500">Received</p>
                        <p className="font-bold text-lg text-green-600">{formatCurrency(financialSummary.receivedAmount)}</p>
                      </div>
                      <div className="bg-white p-3 rounded-md border border-water-100">
                        <p className="text-sm text-water-500">Remaining</p>
                        <p className="font-bold text-lg text-red-600">{formatCurrency(financialSummary.remainingAmount)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {records.map((record) => (
                      <HoverCard key={record.id}>
                        <HoverCardTrigger asChild>
                          <div className="bg-white p-4 rounded-md border border-water-100 flex justify-between items-center cursor-pointer hover:border-water-300 transition-colors">
                            <div>
                              <p className="font-medium">{formatDate(record.timestamp)}</p>
                              <p className="text-sm text-water-600">Duration: {record.hours} hours</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-water-800">{formatCurrency(record.totalAmount)}</p>
                              <p className="text-sm text-water-600">Rate: {formatCurrency(record.rate)}/hr</p>
                            </div>
                          </div>
                        </HoverCardTrigger>
                        <HoverCardContent className="w-80">
                          <div className="space-y-2">
                            <p className="font-semibold">Record Details</p>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <p className="text-water-500">Date:</p>
                              <p>{formatDate(record.timestamp)}</p>
                              <p className="text-water-500">Hours:</p>
                              <p>{record.hours}</p>
                              <p className="text-water-500">Rate:</p>
                              <p>{formatCurrency(record.rate)}/hr</p>
                              <p className="text-water-500">Total:</p>
                              <p>{formatCurrency(record.totalAmount)}</p>
                              <p className="text-water-500">Received:</p>
                              <p className="text-green-600">{formatCurrency(record.receivedAmount || 0)}</p>
                              <p className="text-water-500">Remaining:</p>
                              <p className="text-red-600">{formatCurrency(record.remainingAmount || record.totalAmount - (record.receivedAmount || 0))}</p>
                              {record.notes && (
                                <>
                                  <p className="text-water-500">Notes:</p>
                                  <p>{record.notes}</p>
                                </>
                              )}
                            </div>
                          </div>
                        </HoverCardContent>
                      </HoverCard>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-center py-8 text-water-600">No water supply records for this customer yet.</p>
              )}
            </CardContent>
            <CardFooter className="bg-water-50 border-t border-water-100 justify-end">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  navigate("/records");
                  toast.info(`Viewing all water records`);
                }}
              >
                View All Records
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
