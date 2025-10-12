"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, FileText, History, Plus, Calendar, User } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export default function MedicalRecordsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Id<"patients"> | null>(null);
  const [activeTab, setActiveTab] = useState("history");

  const patients = useQuery(api.patients.getPatients, { 
    search: searchTerm || undefined,
    paginationOpts: { numItems: 50 }
  });

  const medicalHistory = useQuery(
    api.medicalRecords.getMedicalHistory,
    selectedPatient ? { patient_id: selectedPatient } : "skip"
  );

  const clinicalNotes = useQuery(
    api.medicalRecords.getClinicalNotes,
    selectedPatient ? { patient_id: selectedPatient } : "skip"
  );

  const getRecordTypeColor = (type: string) => {
    switch (type) {
      case "diagnosis":
        return "bg-red-100 text-red-800";
      case "procedure":
        return "bg-blue-100 text-blue-800";
      case "medication":
        return "bg-green-100 text-green-800";
      case "lab_result":
        return "bg-yellow-100 text-yellow-800";
      case "imaging":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case "progress_note":
        return "bg-blue-100 text-blue-800";
      case "consultation":
        return "bg-green-100 text-green-800";
      case "discharge_summary":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "resolved":
        return "bg-gray-100 text-gray-800";
      case "chronic":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Medical Records</h1>
        <p className="text-gray-600 mt-2">
          View and manage patient medical records and clinical notes
        </p>
      </div>

      {/* Patient Search */}
      <Card>
        <CardHeader>
          <CardTitle>Select Patient</CardTitle>
          <CardDescription>
            Search for a patient to view their medical records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search patients by name or MRN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {patients?.page.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No patients found</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients?.page.map((patient) => (
                <div
                  key={patient._id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedPatient === patient._id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedPatient(patient._id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {patient.first_name} {patient.last_name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        MRN: {patient.medical_record_number}
                      </p>
                      <p className="text-sm text-gray-500">
                        DOB: {new Date(patient.date_of_birth).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical Records */}
      {selectedPatient && (
        <Card>
          <CardHeader>
            <CardTitle>
              Medical Records - {patients?.page.find(p => p._id === selectedPatient)?.first_name} {patients?.page.find(p => p._id === selectedPatient)?.last_name}
            </CardTitle>
            <CardDescription>
              Complete medical history and clinical notes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="history" className="flex items-center space-x-2">
                  <History className="h-4 w-4" />
                  <span>Medical History</span>
                </TabsTrigger>
                <TabsTrigger value="notes" className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>Clinical Notes</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="history" className="mt-6">
                <div className="space-y-4">
                  {!medicalHistory || medicalHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No medical history records found</p>
                    </div>
                  ) : (
                    medicalHistory.map((record) => (
                      <div key={record._id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">{record.title}</h3>
                            <p className="text-sm text-gray-500">
                              By {record.provider_name} • {new Date(record.date_recorded).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <Badge className={getRecordTypeColor(record.record_type)}>
                              {record.record_type}
                            </Badge>
                            <Badge className={getStatusColor(record.status)}>
                              {record.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-700">{record.description}</p>
                        {record.severity && (
                          <p className="text-sm text-gray-500 mt-2">
                            <strong>Severity:</strong> {record.severity}
                          </p>
                        )}
                        {record.category && (
                          <p className="text-sm text-gray-500">
                            <strong>Category:</strong> {record.category}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="notes" className="mt-6">
                <div className="space-y-4">
                  {!clinicalNotes || clinicalNotes.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No clinical notes found</p>
                    </div>
                  ) : (
                    clinicalNotes.map((note) => (
                      <div key={note._id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">{note.title}</h3>
                            <p className="text-sm text-gray-500">
                              By {note.provider_name} • {new Date(note.date_created).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <Badge className={getNoteTypeColor(note.note_type)}>
                              {note.note_type}
                            </Badge>
                            <Badge variant={note.status === "finalized" ? "default" : "secondary"}>
                              {note.status}
                            </Badge>
                            {note.is_ai_generated && (
                              <Badge variant="outline">AI Generated</Badge>
                            )}
                          </div>
                        </div>
                        <div className="prose max-w-none">
                          <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
                        </div>
                        {note.ai_confidence && (
                          <p className="text-sm text-gray-500 mt-2">
                            <strong>AI Confidence:</strong> {Math.round(note.ai_confidence * 100)}%
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
