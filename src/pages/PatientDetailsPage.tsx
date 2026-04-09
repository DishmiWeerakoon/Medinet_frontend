import { useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Phone, Mail, Activity, FileText, ArrowLeft, Calendar, Heart } from "lucide-react";

const defaultPatient = {
  patient: "Amara Jayasinghe",
  age: 45,
  gender: "Female",
  phone: "+94 77 111 2233",
  condition: "Chest pain, Shortness of breath",
  date: "Mar 10, 2026",
  time: "10:00 AM",
  type: "Physical",
  status: "Upcoming",
};

const medicalHistory = [
  { date: "Feb 20, 2026", diagnosis: "Hypertension", doctor: "Dr. Kumar" },
  { date: "Jan 15, 2026", diagnosis: "Annual Checkup", doctor: "Dr. Silva" },
  { date: "Nov 10, 2025", diagnosis: "Mild Bronchitis", doctor: "Dr. Fernando" },
];

const vitals = [
  { label: "Blood Pressure", value: "130/85 mmHg", status: "Elevated" },
  { label: "Heart Rate", value: "78 bpm", status: "Normal" },
  { label: "Temperature", value: "98.6°F", status: "Normal" },
  { label: "Blood Sugar", value: "110 mg/dL", status: "Normal" },
];

export default function PatientDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const patient = (location.state as any)?.patient || defaultPatient;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-1" />Back
        </Button>

        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
            <User className="h-8 w-8 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">{patient.patient}</h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span>{patient.age} years old</span>
              <span>•</span>
              <span>{patient.gender}</span>
              <Badge variant={patient.status === 'Upcoming' ? 'default' : 'outline'}>{patient.status}</Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact & Appointment */}
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />Appointment Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{patient.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{patient.date} at {patient.time}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <span>Symptoms: <span className="font-medium">{patient.condition}</span></span>
              </div>
              <Badge variant="secondary">{patient.type} Consultation</Badge>
            </CardContent>
          </Card>

          {/* Vitals */}
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Heart className="h-5 w-5 text-health-red" />Current Vitals
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {vitals.map((v, i) => (
                <div key={i} className="p-3 rounded-lg border border-border/50 bg-muted/30">
                  <p className="text-xs text-muted-foreground">{v.label}</p>
                  <p className="font-display font-semibold text-foreground">{v.value}</p>
                  <Badge variant={v.status === 'Normal' ? 'secondary' : 'destructive'} className="mt-1 text-[10px]">{v.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Medical History */}
        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg">📋 Medical History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {medicalHistory.map((h, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">{h.diagnosis}</p>
                    <p className="text-xs text-muted-foreground">By {h.doctor}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{h.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
