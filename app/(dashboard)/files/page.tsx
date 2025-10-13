"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { File } from "lucide-react";

export default function FilesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Files</h1>
        <p className="text-gray-600 mt-2">
          Manage all your uploaded files
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Files</CardTitle>
          <CardDescription>
            Browse and manage all files in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <File className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Files Found
            </h3>
            <p className="text-gray-500">
              Files uploaded to the system will appear here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}