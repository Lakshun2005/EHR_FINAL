"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Calendar, Clock, User, MapPin } from "lucide-react";
import { ScheduleAppointmentDialog } from "@/components/dialogs/ScheduleAppointmentDialog";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export default function AppointmentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);

  const appointments = useQuery(api.appointments.getAppointmentsByDateRange, {
    startDate: selectedDate,
    endDate: selectedDate,
  });

  const cancelAppointment = useMutation(api.appointments.cancelAppointment);
  const rescheduleAppointment = useMutation(api.appointments.rescheduleAppointment);

  const handleCancelAppointment = async (appointmentId: Id<"appointments">) => {
    try {
      await cancelAppointment({ 
        id: appointmentId,
        reason: "Cancelled by user"
      });
      toast.success("Appointment cancelled successfully");
    } catch (error) {
      toast.error("Failed to cancel appointment");
      console.error(error);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "scheduled":
        return "default";
      case "confirmed":
        return "secondary";
      case "in-progress":
        return "default";
      case "completed":
        return "default";
      case "cancelled":
        return "destructive";
      case "no-show":
        return "destructive";
      default:
        return "default";
    }
  };

  const getAppointmentTypeColor = (type: string) => {
    switch (type) {
      case "consultation":
        return "bg-blue-100 text-blue-800";
      case "follow-up":
        return "bg-green-100 text-green-800";
      case "procedure":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600 mt-2">
            Manage and schedule patient appointments
          </p>
        </div>
        <Button onClick={() => setShowScheduleDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Appointment
        </Button>
      </div>

      {/* Date Selector and Search */}
      <Card>
        <CardHeader>
          <CardTitle>View Appointments</CardTitle>
          <CardDescription>
            Select a date to view appointments for that day
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-4">
            <div className="flex-1">
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search appointments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appointments List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Appointments for {new Date(selectedDate).toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </CardTitle>
          <CardDescription>
            {appointments?.length || 0} appointments scheduled
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!appointments || appointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No appointments scheduled for this date</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments
                .filter(appointment => 
                  !searchTerm || 
                  appointment.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  appointment.provider_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  appointment.appointment_type.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((appointment) => (
                <div
                  key={appointment._id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {appointment.patient_name}
                        </h3>
                        <Badge variant={getStatusBadgeVariant(appointment.status)}>
                          {appointment.status}
                        </Badge>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAppointmentTypeColor(appointment.appointment_type)}`}>
                          {appointment.appointment_type}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4" />
                          <span>Dr. {appointment.provider_name}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4" />
                          <span>
                            {new Date(`2000-01-01T${appointment.appointment_time}`).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })} - {appointment.duration_minutes} min
                          </span>
                        </div>
                        {appointment.room_number && (
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4" />
                            <span>Room {appointment.room_number}</span>
                          </div>
                        )}
                      </div>
                      
                      {appointment.reason && (
                        <p className="text-sm text-gray-600 mt-2">
                          <strong>Reason:</strong> {appointment.reason}
                        </p>
                      )}
                      
                      {appointment.notes && (
                        <p className="text-sm text-gray-600 mt-1">
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      {appointment.status === "scheduled" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Handle reschedule
                              const newDate = prompt("Enter new date (YYYY-MM-DD):");
                              const newTime = prompt("Enter new time (HH:MM):");
                              if (newDate && newTime) {
                                rescheduleAppointment({
                                  id: appointment._id,
                                  new_date: newDate,
                                  new_time: newTime,
                                  reason: "Rescheduled by user"
                                }).then(() => {
                                  toast.success("Appointment rescheduled successfully");
                                }).catch(() => {
                                  toast.error("Failed to reschedule appointment");
                                });
                              }
                            }}
                          >
                            Reschedule
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelAppointment(appointment._id)}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Schedule Appointment Dialog */}
      <ScheduleAppointmentDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
      />
    </div>
  );
}
