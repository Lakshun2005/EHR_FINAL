"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatCard } from "@/components/analytics/StatCard";
import { PatientVolumeChart } from "@/components/analytics/PatientVolumeChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, FileText, Activity } from "lucide-react";

export default function DashboardPage() {
  const patientStats = useQuery(api.patients.getPatientStats, {});
  const appointmentStats = useQuery(api.appointments.getAppointmentStats, {});
  const userStats = useQuery(api.users.getUserStats, {});

  const stats = [
    {
      title: "Total Patients",
      value: patientStats?.total || 0,
      icon: Users,
      description: "Active patients in system",
      change: "+12%",
      changeType: "positive" as const,
    },
    {
      title: "Today's Appointments",
      value: appointmentStats?.scheduled || 0,
      icon: Calendar,
      description: "Scheduled for today",
      change: "+5%",
      changeType: "positive" as const,
    },
    {
      title: "Active Users",
      value: userStats?.active_users || 0,
      icon: Activity,
      description: "Currently active staff",
      change: "+2%",
      changeType: "positive" as const,
    },
    {
      title: "Medical Records",
      value: 1247,
      icon: FileText,
      description: "Total records created",
      change: "+8%",
      changeType: "positive" as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome to your EHR Dashboard. Here&apos;s an overview of your healthcare system.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            description={stat.description}
            change={stat.change}
            changeType={stat.changeType}
          />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Patient Volume</CardTitle>
            <CardDescription>
              Patient visits over the last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PatientVolumeChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appointment Status</CardTitle>
            <CardDescription>
              Current appointment distribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {appointmentStats && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Scheduled</span>
                    <span className="font-medium">{appointmentStats.scheduled}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Completed</span>
                    <span className="font-medium">{appointmentStats.completed}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Cancelled</span>
                    <span className="font-medium">{appointmentStats.cancelled}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">No Show</span>
                    <span className="font-medium">{appointmentStats.noShow}</span>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest updates in your healthcare system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">New patient registered</p>
                <p className="text-xs text-gray-500">John Doe - 2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Appointment completed</p>
                <p className="text-xs text-gray-500">Jane Smith - 15 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Lab results available</p>
                <p className="text-xs text-gray-500">Mike Johnson - 1 hour ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
