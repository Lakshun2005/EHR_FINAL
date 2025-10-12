"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, Stethoscope, Pill, AlertTriangle } from "lucide-react";

export default function AIAssistantPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">AI Clinical Assistant</h1>
        <p className="text-gray-600 mt-2">
          AI-powered clinical decision support and analysis tools
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <Brain className="h-8 w-8 text-blue-600 mb-2" />
            <CardTitle>Clinical Assessment</CardTitle>
            <CardDescription>
              AI-powered clinical assessment and diagnosis support
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              Run Assessment
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Pill className="h-8 w-8 text-green-600 mb-2" />
            <CardTitle>Drug Interaction Check</CardTitle>
            <CardDescription>
              Check for potential drug interactions and contraindications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              Check Interactions
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <AlertTriangle className="h-8 w-8 text-orange-600 mb-2" />
            <CardTitle>Risk Prediction</CardTitle>
            <CardDescription>
              Predict patient risk factors and complications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              Analyze Risk
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Stethoscope className="h-8 w-8 text-purple-600 mb-2" />
            <CardTitle>Treatment Recommendations</CardTitle>
            <CardDescription>
              Get AI-powered treatment recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              Get Recommendations
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Brain className="h-8 w-8 text-red-600 mb-2" />
            <CardTitle>Clinical Guidelines</CardTitle>
            <CardDescription>
              Access evidence-based clinical guidelines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              View Guidelines
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Brain className="h-8 w-8 text-indigo-600 mb-2" />
            <CardTitle>Research Assistant</CardTitle>
            <CardDescription>
              AI-powered medical research and literature review
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button disabled className="w-full">
              Start Research
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI Assistant Status</CardTitle>
          <CardDescription>
            Current status of AI services and capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Clinical Assessment Engine</span>
              <span className="text-sm text-gray-500">Coming Soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Drug Interaction Database</span>
              <span className="text-sm text-gray-500">Coming Soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Risk Prediction Models</span>
              <span className="text-sm text-gray-500">Coming Soon</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Natural Language Processing</span>
              <span className="text-sm text-gray-500">Coming Soon</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
