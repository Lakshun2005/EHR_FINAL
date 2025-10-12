import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Shield, Users, Calendar, Brain, FileText } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            EHR Dashboard
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            A comprehensive Electronic Health Record system designed for modern healthcare providers. 
            Manage patients, appointments, medical records, and more with our intuitive dashboard.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/sign-in">
              <Button size="lg" className="px-8">
                Sign In
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button size="lg" variant="outline" className="px-8">
                Get Started
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Patient Management</CardTitle>
              <CardDescription>
                Comprehensive patient directory with medical records, history, and demographics
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Calendar className="h-8 w-8 text-green-600 mb-2" />
              <CardTitle>Appointment Scheduling</CardTitle>
              <CardDescription>
                Smart scheduling system with conflict detection and automated reminders
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <FileText className="h-8 w-8 text-purple-600 mb-2" />
              <CardTitle>Medical Records</CardTitle>
              <CardDescription>
                Secure, organized medical records with easy search and retrieval
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Brain className="h-8 w-8 text-orange-600 mb-2" />
              <CardTitle>AI Assistant</CardTitle>
              <CardDescription>
                AI-powered clinical decision support and documentation assistance
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="h-8 w-8 text-red-600 mb-2" />
              <CardTitle>Security & Compliance</CardTitle>
              <CardDescription>
                HIPAA-compliant with enterprise-grade security and access controls
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-8 w-8 text-indigo-600 mb-2" />
              <CardTitle>Team Collaboration</CardTitle>
              <CardDescription>
                Real-time communication and task management for healthcare teams
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Healthcare Practice?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Join thousands of healthcare providers who trust our EHR system
          </p>
          <Link href="/sign-up">
            <Button size="lg" className="px-12">
              Start Your Free Trial
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}