import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Lightbulb, Heart, Activity, TrendingUp, Clock, Building, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

const healthTips = [
  { tip: "Drink at least 8 glasses of water daily", icon: Lightbulb },
  { tip: "Take a 30-minute walk every day", icon: Activity },
  { tip: "Get 7-8 hours of sleep each night", icon: Heart },
  { tip: "Eat more fruits and vegetables", icon: TrendingUp },
];

interface Appointment {
  id: string;
  doctor_name: string | null;
  doctor_specialization: string | null;
  type: string;
  hospital: string | null;
  appointment_date: string;
  appointment_time: string | null;
  status: string;
  meeting_link: string | null;
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchAppointments = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("id, doctor_name, doctor_specialization, type, hospital, appointment_date, appointment_time, status, meeting_link")
        .eq("patient_id", user.id)
        .gte("appointment_date", new Date().toISOString())
        .order("appointment_date", { ascending: true })
        .limit(5);
      setAppointments((data as Appointment[]) || []);
    };
    fetchAppointments();
  }, [user]);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Welcome back, {user?.name?.split(' ')[0]}</h1>
          <p className="text-muted-foreground text-sm mt-1">Here's your health overview for today</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Health Tips */}
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-health-orange" />Daily Health Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {healthTips.map((t, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <t.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm text-foreground">{t.tip}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Upcoming Appointments */}
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <CalendarCheck className="h-5 w-5 text-primary" />Upcoming Appointments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming appointments</p>
              ) : (
                appointments.map(apt => (
                  <div key={apt.id} className="p-3 rounded-lg border border-border/50 hover:shadow-card transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm text-foreground">{apt.doctor_name}</p>
                        <p className="text-xs text-muted-foreground">{apt.doctor_specialization} • {apt.type === "hospital" ? apt.hospital : "Video Call"}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <Badge variant={apt.status === "pending" ? "default" : "outline"} className="text-xs">{apt.status}</Badge>
                        <p className="text-xs text-muted-foreground">{new Date(apt.appointment_date).toLocaleDateString()}</p>
                        <p className="text-xs text-muted-foreground">{apt.appointment_time}</p>
                        {apt.type === "video" && apt.meeting_link && (
                          <Button size="sm" variant="outline" className="text-xs mt-1" onClick={() => navigate(`/video-consultation?id=${apt.id}`)}>
                            <Video className="h-3 w-3 mr-1" /> Join Call
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
