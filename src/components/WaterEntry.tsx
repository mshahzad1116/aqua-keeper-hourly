import { useState, useEffect } from "react";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Customer, WaterRecord } from "@/types";
import { calculateAmount, generateId } from "@/lib/utils";
import { toast } from "sonner";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface WaterEntryProps {
  customers: Customer[];
  onAddRecord: (record: WaterRecord) => void;
}

export function WaterEntry({ customers, onAddRecord }: WaterEntryProps) {
  const [customerId, setCustomerId] = useState("");
  const [rate, setRate] = useState(550); // Updated default rate to 550
  const [notes, setNotes] = useState("");
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("12:00");
  const [endTime, setEndTime] = useState("13:00");
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(0);
  const [receivedAmount, setReceivedAmount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(550); // Updated default amount to 550
  const [remainingAmount, setRemainingAmount] = useState(550); // Updated default remaining to 550

  // Update duration and amount calculations when times or dates change
  useEffect(() => {
    updateDuration();
  }, [startDate, endDate, startTime, endTime, rate]);

  // Update remaining amount when total or received amount changes
  useEffect(() => {
    setRemainingAmount(totalAmount - receivedAmount);
  }, [totalAmount, receivedAmount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerId) {
      toast.error("Please select a customer");
      return;
    }
    
    // Parse start and end time
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    // Create start and end timestamps
    const startTimestamp = new Date(startDate);
    startTimestamp.setHours(startHour, startMinute);
    
    const endTimestamp = new Date(endDate);
    endTimestamp.setHours(endHour, endMinute);
    
    // Validate times
    if (endTimestamp <= startTimestamp) {
      toast.error("End time must be after start time");
      return;
    }
    
    // Calculate total hours from start to end time
    const totalHours = (endTimestamp.getTime() - startTimestamp.getTime()) / (1000 * 60 * 60);
    
    const newRecord: WaterRecord = {
      id: generateId(),
      customerId,
      timestamp: startTimestamp, // Use start time as the timestamp for backward compatibility
      startTime: startTimestamp,
      endTime: endTimestamp,
      hours: totalHours,
      rate,
      totalAmount,
      receivedAmount,
      remainingAmount,
      notes: notes || undefined,
    };
    
    onAddRecord(newRecord);
    toast.success("Water supply record added successfully!");
    
    // Reset form except rate
    setCustomerId("");
    setHours(Math.floor(totalHours));
    setMinutes(Math.round((totalHours % 1) * 60));
    setNotes("");
    setReceivedAmount(0);
    setRemainingAmount(totalAmount);
  };
  
  // Update hours and minutes when start/end times or dates change
  const updateDuration = () => {
    // Parse start and end time
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    // Create timestamps for calculation
    const startTimestamp = new Date(startDate);
    startTimestamp.setHours(startHour, startMinute);
    
    const endTimestamp = new Date(endDate);
    endTimestamp.setHours(endHour, endMinute);
    
    // Calculate total minutes
    if (endTimestamp >= startTimestamp) {
      const totalMinutes = (endTimestamp.getTime() - startTimestamp.getTime()) / (1000 * 60);
      const newHours = Math.floor(totalMinutes / 60);
      const newMinutes = totalMinutes % 60;
      
      setHours(newHours);
      setMinutes(newMinutes);
      
      // Update total amount
      const totalHours = newHours + (newMinutes / 60);
      const amount = calculateAmount(totalHours, rate);
      setTotalAmount(amount);
      setRemainingAmount(amount - receivedAmount);
    }
  };
  
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Add Water Supply Record</CardTitle>
        <CardDescription>
          Record water supply for customers
        </CardDescription>
      </CardHeader>
      
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer">Customer</Label>
            <Select
              value={customerId}
              onValueChange={setCustomerId}
            >
              <SelectTrigger id="customer">
                <SelectValue placeholder="Select a customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Start Date Picker */}
          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !startDate && "text-muted-foreground"
                  )}
                  id="startDate"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "PPP") : <span>Pick a start date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(newDate) => {
                    if (newDate) {
                      setStartDate(newDate);
                      updateDuration();
                    }
                  }}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
          
          {/* Start Time Picker */}
          <div className="space-y-2">
            <Label htmlFor="startTime">Start Time</Label>
            <div className="relative">
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  updateDuration();
                }}
                className="w-full pl-10"
              />
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          
          {/* End Date Picker */}
          <div className="space-y-2">
            <Label htmlFor="endDate">End Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !endDate && "text-muted-foreground"
                  )}
                  id="endDate"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "PPP") : <span>Pick an end date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(newDate) => {
                    if (newDate) {
                      setEndDate(newDate);
                      updateDuration();
                    }
                  }}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
          
          {/* End Time Picker */}
          <div className="space-y-2">
            <Label htmlFor="endTime">End Time</Label>
            <div className="relative">
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  updateDuration();
                }}
                className="w-full pl-10"
              />
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="hours">Hours</Label>
              <Input
                id="hours"
                type="number"
                min="0"
                step="1"
                value={hours}
                readOnly
                className="bg-gray-100"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="minutes">Minutes</Label>
              <Input
                id="minutes"
                type="number"
                min="0"
                max="59"
                step="1"
                value={minutes}
                readOnly
                className="bg-gray-100"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="rate">Rate (Rs.)</Label>
              <Input
                id="rate"
                type="number"
                value={rate}
                onChange={(e) => {
                  const newRate = parseFloat(e.target.value);
                  setRate(newRate);
                  
                  // Immediately calculate new total and remaining amount
                  const totalHours = hours + (minutes / 60);
                  const newAmount = calculateAmount(totalHours, newRate);
                  setTotalAmount(newAmount);
                  setRemainingAmount(newAmount - receivedAmount);
                }}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total">Total Amount</Label>
              <Input
                id="total"
                value={`Rs. ${totalAmount}`}
                readOnly
                className="bg-gray-50"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="received">Received Amount</Label>
              <Input
                id="received"
                type="number"
                min="0"
                step="1"
                value={receivedAmount}
                onChange={(e) => setReceivedAmount(parseFloat(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="remaining">Remaining Amount</Label>
              <Input
                id="remaining"
                value={`Rs. ${remainingAmount}`}
                readOnly
                className="bg-gray-50"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional details..."
            />
          </div>
        </CardContent>
        
        <CardFooter>
          <Button type="submit" className="w-full bg-water-600 hover:bg-water-700">
            Save Record
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
