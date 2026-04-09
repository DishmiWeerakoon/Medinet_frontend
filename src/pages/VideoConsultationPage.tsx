import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Video, Phone, PhoneOff, Mic, MicOff, Monitor, User, Calendar, Clock } from "lucide-react";

interface AppointmentDetails {
  id: string;
  patient_name: string | null;
  patient_email: string | null;
  doctor_name: string | null;
  doctor_specialization: string | null;
  appointment_date: string;
  appointment_time: string | null;
  status: string;
  meeting_link: string | null;
}

export default function VideoConsultationPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const appointmentId = searchParams.get("id");
  const [appointment, setAppointment] = useState<AppointmentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [callActive, setCallActive] = useState(false);
  const [micOn, setMicOn] = useState(true);

  useEffect(() => {
    if (!appointmentId || !user) return;
    const fetchAppointment = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("id, patient_name, patient_email, doctor_name, doctor_specialization, appointment_date, appointment_time, status, meeting_link")
        .eq("id", appointmentId)
        .single();
      setAppointment(data as AppointmentDetails | null);
      setLoading(false);
    };
    fetchAppointment();
  }, [appointmentId, user]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!appointment) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <p className="text-muted-foreground">Appointment not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </DashboardLayout>
    );
  }

  const isDoctor = user?.role === "doctor";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <Video className="h-6 w-6 text-primary" /> Video Consultation
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {isDoctor ? `Patient: ${appointment.patient_name}` : `Doctor: ${appointment.doctor_name}`}
            </p>
          </div>
          <Badge variant={callActive ? "default" : "outline"} className="text-sm">
            {callActive ? "In Call" : "Not Connected"}
          </Badge>
        </div>

        {/* Video Area */}
        <Card className="shadow-card border-border/50 overflow-hidden">
          <CardContent className="p-0">
            <div className="relative bg-muted aspect-video flex items-center justify-center">
              {callActive ? (
                <>
                  {/* Main video placeholder */}
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Monitor className="h-16 w-16" />
                    <p className="text-lg font-medium">Video consultation in progress</p>
                    <p className="text-sm">Connected with {isDoctor ? appointment.patient_name : appointment.doctor_name}</p>
                  </div>
                  {/* Self view */}
                  <div className="absolute bottom-4 right-4 w-32 h-24 bg-background border border-border rounded-lg flex items-center justify-center shadow-lg">
                    <div className="flex flex-col items-center gap-1 text-muted-foreground">
                      <User className="h-6 w-6" />
                      <span className="text-xs">You</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                  <Video className="h-20 w-20" />
                  <p className="text-lg font-medium">Ready to connect</p>
                  <p className="text-sm">Click "Start Call" to begin the consultation</p>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 p-4 bg-card border-t border-border">
              <Button
                variant={micOn ? "outline" : "destructive"}
                size="icon"
                className="rounded-full h-12 w-12"
                onClick={() => setMicOn(!micOn)}
              >
                {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>

              {callActive ? (
                <Button
                  variant="destructive"
                  size="lg"
                  className="rounded-full px-8"
                  onClick={() => setCallActive(false)}
                >
                  <PhoneOff className="h-5 w-5 mr-2" /> End Call
                </Button>
              ) : (
                <Button
                  className="rounded-full px-8 gradient-primary border-0 text-primary-foreground"
                  size="lg"
                  onClick={() => setCallActive(true)}
                >
                  <Phone className="h-5 w-5 mr-2" /> Start Call
                </Button>
              )}

              <Button variant="outline" size="icon" className="rounded-full h-12 w-12">
                <Monitor className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Appointment Details */}
        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg">Appointment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Doctor</p>
                <p className="font-medium">{appointment.doctor_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Specialization</p>
                <p className="font-medium">{appointment.doctor_specialization}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Patient</p>
                <p className="font-medium">{appointment.patient_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Patient Email</p>
                <p className="font-medium">{appointment.patient_email}</p>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{new Date(appointment.appointment_date).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{appointment.appointment_time}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Button variant="outline" onClick={() => navigate(-1)}>Back to Dashboard</Button>
      </div>
    </DashboardLayout>
  );
}
