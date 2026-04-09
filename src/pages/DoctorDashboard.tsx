import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Users, Stethoscope, Clock, Video, Building } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface DoctorAppointment {
  id: string;
  patient_name: string | null;
  patient_email: string | null;
  type: string;
  hospital: string | null;
  appointment_date: string;
  appointment_time: string | null;
  status: string;
  doctor_specialization: string | null;
  meeting_link: string | null;
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("id, patient_name, patient_email, type, hospital, appointment_date, appointment_time, status, doctor_specialization, meeting_link")
        .eq("doctor_id", user.id)
        .order("appointment_date", { ascending: true });
      setAppointments((data as DoctorAppointment[]) || []);
    };
    fetch();
  }, [user]);

  const upcoming = appointments.filter(a => a.status === "pending");
  const hospitalsDisplay = user?.hospitals?.join(", ") || user?.hospital || "";

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold">Welcome, {user?.name} 🩺</h1>
          <p className="text-muted-foreground text-sm mt-1">{user?.specialization} {hospitalsDisplay && `• ${hospitalsDisplay}`}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Upcoming", value: upcoming.length.toString(), icon: CalendarCheck, color: "text-primary", bg: "bg-primary/10" },
            { label: "Total Appointments", value: appointments.length.toString(), icon: Users, color: "text-health-green", bg: "bg-health-green/10" },
            { label: "Pending Reviews", value: upcoming.length.toString(), icon: Clock, color: "text-health-orange", bg: "bg-health-orange/10" },
          ].map(s => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-4">
                <div className={`p-3 rounded-xl ${s.bg}`}><s.icon className={`h-5 w-5 ${s.color}`} /></div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-xl font-display font-bold">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />Patient Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No appointments yet</p>
            ) : (
              <div className="space-y-3">
                {appointments.map(apt => (
                  <div key={apt.id} className="p-4 rounded-xl border border-border/50 hover:shadow-card transition-shadow">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <p className="font-medium text-foreground">{apt.patient_name || "Unknown"}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{apt.patient_email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={apt.type === "video" ? "default" : "secondary"}>
                          {apt.type === "video" ? <><Video className="h-3 w-3 mr-1" />Video</> : <><Building className="h-3 w-3 mr-1" />Hospital</>}
                        </Badge>
                        <Badge variant={apt.status === "pending" ? "default" : "outline"}>{apt.status}</Badge>
                      </div>
                      {apt.type === "video" && apt.meeting_link && (
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate(`/video-consultation?id=${apt.id}`)}>
                          <Video className="h-3 w-3 mr-1" /> Join Call
                        </Button>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><CalendarCheck className="h-3 w-3" />{new Date(apt.appointment_date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.appointment_time || ""}</span>
                      {apt.hospital && <span className="flex items-center gap-1"><Building className="h-3 w-3" />{apt.hospital}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
