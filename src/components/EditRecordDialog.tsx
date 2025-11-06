
import { useState, useEffect } from "react";
import { WaterRecord, Customer } from "@/types";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Clock, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface EditRecordDialogProps {
  record: WaterRecord;
  customers: Customer[];
  onUpdate: (record: WaterRecord) => void;
}

export function EditRecordDialog({ record, customers, onUpdate }: EditRecordDialogProps) {
  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState(record.customerId);
  const [startDate, setStartDate] = useState<Date>(record.startTime);
  const [endDate, setEndDate] = useState<Date>(record.endTime);
  const [startTime, setStartTime] = useState(format(record.startTime, "HH:mm"));
  const [endTime, setEndTime] = useState(format(record.endTime, "HH:mm"));
  const [hours, setHours] = useState(Math.floor(record.hours));
  const [minutes, setMinutes] = useState(Math.round((record.hours % 1) * 60));
  const [rate, setRate] = useState(record.rate);
  const [totalAmount, setTotalAmount] = useState(record.totalAmount);
  const [receivedAmount, setReceivedAmount] = useState(record.receivedAmount || 0);
  const [remainingAmount, setRemainingAmount] = useState(record.remainingAmount || record.totalAmount);
  const [notes, setNotes] = useState(record.notes || "");

  // Update duration and amount calculations when times or dates change
  useEffect(() => {
    updateDuration();
  }, [startDate, endDate, startTime, endTime, rate]);

  // Update remaining amount when total or received amount changes
  useEffect(() => {
    setRemainingAmount(totalAmount - receivedAmount);
  }, [totalAmount, receivedAmount]);

  // Reset form when dialog opens with current record data
  useEffect(() => {
    if (open) {
      setCustomerId(record.customerId);
      setStartDate(record.startTime);
      setEndDate(record.endTime);
      setStartTime(format(record.startTime, "HH:mm"));
      setEndTime(format(record.endTime, "HH:mm"));
      setHours(Math.floor(record.hours));
      setMinutes(Math.round((record.hours % 1) * 60));
      setRate(record.rate);
      setTotalAmount(record.totalAmount);
      setReceivedAmount(record.receivedAmount || 0);
      setRemainingAmount(record.remainingAmount || record.totalAmount);
      setNotes(record.notes || "");
    }
  }, [open, record]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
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
    
    const updatedRecord: WaterRecord = {
      ...record,
      customerId,
      timestamp: startTimestamp, // Keep this for backward compatibility
      startTime: startTimestamp,
      endTime: endTimestamp,
      hours: totalHours,
      rate,
      totalAmount,
      receivedAmount,
      remainingAmount,
      notes: notes || undefined,
    };
    
    onUpdate(updatedRecord);
    setOpen(false);
    toast.success("Record updated successfully");
  };

  // Update hours and minutes when start/end times or dates change
  const updateDuration = () => {
    try {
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
        const amount = totalHours * rate;
        setTotalAmount(amount);
        setRemainingAmount(amount - receivedAmount);
      }
    } catch (error) {
      console.error("Error updating duration:", error);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1">
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Water Supply Record</DialogTitle>
          <DialogDescription>
            Update the details of this water supply record
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-customer">Customer</Label>
            <Select
              value={customerId}
              onValueChange={setCustomerId}
            >
              <SelectTrigger id="edit-customer">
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
          
          <div className="grid grid-cols-2 gap-4">
            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="edit-start-date">Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                    id="edit-start-date"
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
            
            {/* Start Time */}
            <div className="space-y-2">
              <Label htmlFor="edit-start-time">Start Time</Label>
              <div className="relative">
                <Input
                  id="edit-start-time"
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
            
            {/* End Date */}
            <div className="space-y-2">
              <Label htmlFor="edit-end-date">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                    id="edit-end-date"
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
            
            {/* End Time */}
            <div className="space-y-2">
              <Label htmlFor="edit-end-time">End Time</Label>
              <div className="relative">
                <Input
                  id="edit-end-time"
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
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-hours">Hours</Label>
              <Input
                id="edit-hours"
                type="number"
                min="0"
                step="1"
                value={hours}
                readOnly
                className="bg-gray-100"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-minutes">Minutes</Label>
              <Input
                id="edit-minutes"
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
              <Label htmlFor="edit-rate">Rate (Rs.)</Label>
              <Input
                id="edit-rate"
                type="number"
                value={rate}
                onChange={(e) => {
                  setRate(parseFloat(e.target.value));
                  updateDuration(); // Recalculate amount
                }}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-total">Total Amount</Label>
              <Input
                id="edit-total"
                value={`Rs. ${totalAmount}`}
                readOnly
                className="bg-gray-50"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-received">Received Amount</Label>
              <Input
                id="edit-received"
                type="number"
                min="0"
                step="100"
                value={receivedAmount}
                onChange={(e) => setReceivedAmount(parseFloat(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="edit-remaining">Remaining Amount</Label>
              <Input
                id="edit-remaining"
                value={`Rs. ${remainingAmount}`}
                readOnly
                className="bg-gray-50"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="edit-notes">Notes (Optional)</Label>
            <Textarea
              id="edit-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional details..."
            />
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
