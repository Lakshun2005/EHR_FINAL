"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Workflow, Play, Pause, Trash2 } from "lucide-react";

export default function WorkflowsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workflow Management</h1>
          <p className="text-gray-600 mt-2">
            Create and manage automated workflows for your healthcare processes
          </p>
        </div>
        <Button disabled>
          <Workflow className="h-4 w-4 mr-2" />
          Create Workflow
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Workflows</CardTitle>
            <CardDescription>
              Currently running automated workflows
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Active Workflows
              </h3>
              <p className="text-gray-500 mb-4">
                Create your first workflow to automate healthcare processes
              </p>
              <Button disabled>
                Coming Soon
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflow Templates</CardTitle>
            <CardDescription>
              Pre-built workflow templates for common processes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Patient Onboarding</h3>
                    <p className="text-sm text-gray-500">
                      Automate new patient registration and setup
                    </p>
                  </div>
                  <Button size="sm" variant="outline" disabled>
                    Use Template
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Appointment Reminders</h3>
                    <p className="text-sm text-gray-500">
                      Send automated appointment reminders
                    </p>
                  </div>
                  <Button size="sm" variant="outline" disabled>
                    Use Template
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">Lab Results Processing</h3>
                    <p className="text-sm text-gray-500">
                      Process and notify about lab results
                    </p>
                  </div>
                  <Button size="sm" variant="outline" disabled>
                    Use Template
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Workflow Runs</CardTitle>
          <CardDescription>
            History of workflow executions and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Workflow className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Workflow Runs
            </h3>
            <p className="text-gray-500">
              Workflow execution history will appear here
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
