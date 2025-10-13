"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

const appointmentSchema = z.object({
  patient_id: z.string().min(1, "Patient is required"),
  provider_id: z.string().min(1, "Provider is required"),
  appointment_date: z.string().min(1, "Date is required"),
  appointment_time: z.string().min(1, "Time is required"),
  duration_minutes: z.number().min(15, "Duration must be at least 15 minutes"),
  appointment_type: z.string().min(1, "Appointment type is required"),
  reason: z.string().optional(),
  notes: z.string().optional(),
  room_number: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface ScheduleAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScheduleAppointmentDialog({ open, onOpenChange }: ScheduleAppointmentDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [patientOpen, setPatientOpen] = useState(false);
  const [providerOpen, setProviderOpen] = useState(false);
  
  const patients = useQuery(api.patients.getPatients, { paginationOpts: { numItems: 100 } });
  const users = useQuery(api.users.getUsers, { paginationOpts: { numItems: 100 } });
  const createAppointment = useMutation(api.appointments.createAppointment);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
  });

  const selectedPatientId = watch("patient_id");
  const selectedProviderId = watch("provider_id");

  const selectedPatient = patients?.page.find(p => p._id === selectedPatientId);
  const selectedProvider = users?.page.find(u => u._id === selectedProviderId);

  const onSubmit = async (data: AppointmentFormData) => {
    setIsLoading(true);
    try {
      await createAppointment({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        patient_id: data.patient_id as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        provider_id: data.provider_id as any,
        appointment_date: data.appointment_date,
        appointment_time: data.appointment_time,
        duration_minutes: data.duration_minutes,
        appointment_type: data.appointment_type,
        reason: data.reason || undefined,
        notes: data.notes || undefined,
        room_number: data.room_number || undefined,
      });
      
      toast.success("Appointment scheduled successfully");
      reset();
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to schedule appointment");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule New Appointment</DialogTitle>
          <DialogDescription>
            Create a new appointment for a patient
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Patient Selection */}
          <div>
            <Label>Patient *</Label>
            <Popover open={patientOpen} onOpenChange={setPatientOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={patientOpen}
                  className="w-full justify-between"
                >
                  {selectedPatient
                    ? `${selectedPatient.first_name} ${selectedPatient.last_name} (${selectedPatient.medical_record_number})`
                    : "Select patient..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search patients..." />
                  <CommandEmpty>No patient found.</CommandEmpty>
                  <CommandGroup>
                    {patients?.page.map((patient) => (
                      <CommandItem
                        key={patient._id}
                        value={`${patient.first_name} ${patient.last_name} ${patient.medical_record_number}`}
                        onSelect={() => {
                          setValue("patient_id", patient._id);
                          setPatientOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedPatientId === patient._id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {patient.first_name} {patient.last_name} ({patient.medical_record_number})
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {errors.patient_id && (
              <p className="text-sm text-red-600 mt-1">
                {errors.patient_id.message}
              </p>
            )}
          </div>

          {/* Provider Selection */}
          <div>
            <Label>Provider *</Label>
            <Popover open={providerOpen} onOpenChange={setProviderOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={providerOpen}
                  className="w-full justify-between"
                >
                  {selectedProvider
                    ? `Dr. ${selectedProvider.first_name} ${selectedProvider.last_name}`
                    : "Select provider..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0">
                <Command>
                  <CommandInput placeholder="Search providers..." />
                  <CommandEmpty>No provider found.</CommandEmpty>
                  <CommandGroup>
                    {users?.page.map((user) => (
                      <CommandItem
                        key={user._id}
                        value={`${user.first_name} ${user.last_name}`}
                        onSelect={() => {
                          setValue("provider_id", user._id);
                          setProviderOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedProviderId === user._id ? "opacity-100" : "opacity-0"
                          )}
                        />
                        Dr. {user.first_name} {user.last_name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {errors.provider_id && (
              <p className="text-sm text-red-600 mt-1">
                {errors.provider_id.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="appointment_date">Date *</Label>
              <Input
                id="appointment_date"
                type="date"
                {...register("appointment_date")}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.appointment_date && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.appointment_date.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="appointment_time">Time *</Label>
              <Input
                id="appointment_time"
                type="time"
                {...register("appointment_time")}
              />
              {errors.appointment_time && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.appointment_time.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="duration_minutes">Duration (minutes) *</Label>
              <Select onValueChange={(value) => setValue("duration_minutes", parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
              {errors.duration_minutes && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.duration_minutes.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="appointment_type">Type *</Label>
              <Select onValueChange={(value) => setValue("appointment_type", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="consultation">Consultation</SelectItem>
                  <SelectItem value="follow-up">Follow-up</SelectItem>
                  <SelectItem value="procedure">Procedure</SelectItem>
                  <SelectItem value="checkup">Checkup</SelectItem>
                </SelectContent>
              </Select>
              {errors.appointment_type && (
                <p className="text-sm text-red-600 mt-1">
                  {errors.appointment_type.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="room_number">Room Number</Label>
            <Input
              id="room_number"
              {...register("room_number")}
              placeholder="Enter room number"
            />
          </div>

          <div>
            <Label htmlFor="reason">Reason for Visit</Label>
            <Input
              id="reason"
              {...register("reason")}
              placeholder="Enter reason for visit"
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              {...register("notes")}
              placeholder="Enter any additional notes"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Scheduling..." : "Schedule Appointment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
