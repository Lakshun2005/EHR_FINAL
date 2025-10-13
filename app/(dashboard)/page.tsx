"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { StatCard } from "@/components/analytics/StatCard";
import { PatientVolumeChart } from "@/components/analytics/PatientVolumeChart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, Activity, Folder } from "lucide-react";
import { FileDistributionChart } from "@/components/analytics/FileDistributionChart";
import { RecentUploads } from "@/components/analytics/RecentUploads";

export default function DashboardPage() {
  const patientStats = useQuery(api.patients.getPatientStats, {});
  const appointmentStats = useQuery(api.appointments.getAppointmentStats, {});
  const userStats = useQuery(api.users.getUserStats, {});
  const fileStats = useQuery(api.files.getFileStats, {});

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
      title: "Total Files",
      value: fileStats?.total || 0,
      icon: Folder,
      description: "Total files uploaded",
      change: "+20%",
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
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
            <CardTitle>File Distribution</CardTitle>
            <CardDescription>
              Distribution of file types
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileDistributionChart />
          </CardContent>
        </Card>
      </div>

      {/* Recent Uploads */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Uploads</CardTitle>
          <CardDescription>
            Recently uploaded files in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RecentUploads />
        </CardContent>
      </Card>
    </div>
  );
}