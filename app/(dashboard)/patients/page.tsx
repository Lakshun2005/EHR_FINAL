"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { AddPatientDialog } from "@/components/dialogs/AddPatientDialog";
import { EditPatientDialog } from "@/components/dialogs/EditPatientDialog";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export default function PatientsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Id<"patients"> | null>(null);

  const patients = useQuery(api.patients.getPatients, { 
    search: searchTerm || undefined,
    paginationOpts: { numItems: 50 }
  });
  
  const deletePatient = useMutation(api.patients.deletePatient);

  const handleDeletePatient = async (patientId: Id<"patients">) => {
    try {
      await deletePatient({ id: patientId });
      toast.success("Patient deleted successfully");
    } catch (error) {
      toast.error("Failed to delete patient");
      console.error(error);
    }
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "default";
      default:
        return "default";
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active":
        return "default";
      case "inactive":
        return "secondary";
      case "deceased":
        return "destructive";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patient Directory</h1>
          <p className="text-gray-600 mt-2">
            Manage and view all patient records
          </p>
        </div>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Patient
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Search Patients</CardTitle>
          <CardDescription>
            Search by name, MRN, or other patient information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Patients ({patients?.page.length || 0})</CardTitle>
          <CardDescription>
            All patients in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {patients?.page.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No patients found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">MRN</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">DOB</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Gender</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Risk Level</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Last Visit</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients?.page.map((patient) => (
                    <tr key={patient._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {patient.first_name} {patient.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{patient.email_address}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {patient.medical_record_number}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {new Date(patient.date_of_birth).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {patient.gender}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getStatusBadgeVariant(patient.status)}>
                          {patient.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getRiskBadgeVariant(patient.risk_level)}>
                          {patient.risk_level}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {patient.last_visit_date 
                          ? new Date(patient.last_visit_date).toLocaleDateString()
                          : "Never"
                        }
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {/* Navigate to patient detail */}}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingPatient(patient._id)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePatient(patient._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <AddPatientDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
      />
      
      {editingPatient && (
        <EditPatientDialog
          patientId={editingPatient}
          open={!!editingPatient}
          onOpenChange={(open) => !open && setEditingPatient(null)}
        />
      )}
    </div>
  );
}
