"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Mic, Upload, Wand2 } from "lucide-react";

export default function DocumentationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Smart Documentation</h1>
        <p className="text-gray-600 mt-2">
          AI-powered documentation tools for efficient clinical note generation
        </p>
      </div>

      <Tabs defaultValue="form" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="form" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Generate from Form</span>
          </TabsTrigger>
          <TabsTrigger value="voice" className="flex items-center space-x-2">
            <Mic className="h-4 w-4" />
            <span>Transcribe Voice</span>
          </TabsTrigger>
          <TabsTrigger value="document" className="flex items-center space-x-2">
            <Upload className="h-4 w-4" />
            <span>Extract from Document</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form">
          <Card>
            <CardHeader>
              <CardTitle>Generate from Form</CardTitle>
              <CardDescription>
                Fill out structured data to generate clinical notes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Wand2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Form-based Documentation
                </h3>
                <p className="text-gray-500 mb-4">
                  This feature will allow you to generate clinical notes from structured forms
                </p>
                <Button disabled>
                  Coming Soon
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice">
          <Card>
            <CardHeader>
              <CardTitle>Voice Transcription</CardTitle>
              <CardDescription>
                Convert voice recordings to clinical notes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Mic className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Voice-to-Text Documentation
                </h3>
                <p className="text-gray-500 mb-4">
                  This feature will allow you to transcribe voice recordings into clinical notes
                </p>
                <Button disabled>
                  Coming Soon
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="document">
          <Card>
            <CardHeader>
              <CardTitle>Document Extraction</CardTitle>
              <CardDescription>
                Extract information from uploaded documents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Document Processing
                </h3>
                <p className="text-gray-500 mb-4">
                  This feature will allow you to extract information from uploaded documents
                </p>
                <Button disabled>
                  Coming Soon
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
