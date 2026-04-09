import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Clock, Video, Building } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface AppointmentRow {
  id: string;
  patient_name: string | null;
  patient_email: string | null;
  type: string;
  hospital: string | null;
  appointment_date: string;
  appointment_time: string | null;
  status: string;
}

// We'll also fetch patient profile details
interface PatientProfile {
  age: number | null;
  gender: string | null;
}

export default function DoctorAppointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<(AppointmentRow & { patientAge?: number | null; patientGender?: string | null; meeting_link?: string | null })[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      const { data: appts } = await supabase
        .from("appointments")
        .select("id, patient_id, patient_name, patient_email, type, hospital, appointment_date, appointment_time, status, meeting_link")
        .eq("doctor_id", user.id)
        .order("appointment_date", { ascending: true });

      if (!appts?.length) { setAppointments([]); return; }

      // Fetch patient profiles for age/gender
      const patientIds = [...new Set(appts.map(a => a.patient_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, age, gender")
        .in("user_id", patientIds);

      const profileMap = new Map<string, PatientProfile>();
      profiles?.forEach(p => profileMap.set(p.user_id, { age: p.age, gender: p.gender }));

      setAppointments(appts.map(a => ({
        ...a,
        patientAge: profileMap.get(a.patient_id)?.age,
        patientGender: profileMap.get(a.patient_id)?.gender,
        meeting_link: a.meeting_link,
      })));
    };
    fetchData();
  }, [user]);

  const upcoming = appointments.filter(a => a.status === "pending");
  const completed = appointments.filter(a => a.status !== "pending");

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold">📋 My Appointments</h1>
          <p className="text-muted-foreground text-sm mt-1">View and manage your appointments</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Upcoming", value: upcoming.length.toString(), color: "text-primary", bg: "bg-primary/10" },
            { label: "Completed", value: completed.length.toString(), color: "text-health-green", bg: "bg-health-green/10" },
            { label: "Total", value: appointments.length.toString(), color: "text-health-purple", bg: "bg-health-purple/10" },
          ].map(s => (
            <Card key={s.label} className="shadow-card border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${s.bg}`}><CalendarCheck className={`h-5 w-5 ${s.color}`} /></div>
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
            <CardTitle className="font-display text-lg">All Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No appointments yet</p>
            ) : (
              <div className="space-y-3">
                {appointments.map(apt => (
                  <div key={apt.id} className="p-4 rounded-xl border border-border/50 hover:shadow-card transition-shadow">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{apt.patient_name || "Unknown"}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{apt.patient_email}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          {apt.patientAge && <span>Age: {apt.patientAge}</span>}
                          {apt.patientGender && <span>Gender: {apt.patientGender}</span>}
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><CalendarCheck className="h-3 w-3" />{new Date(apt.appointment_date).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{apt.appointment_time || ""}</span>
                          {apt.hospital && <span className="flex items-center gap-1"><Building className="h-3 w-3" />{apt.hospital}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={apt.type === "video" ? "default" : "secondary"}>
                          {apt.type === "video" ? <><Video className="h-3 w-3 mr-1" />Video</> : <><Building className="h-3 w-3 mr-1" />Hospital</>}
                        </Badge>
                        <Badge variant={apt.status === "pending" ? "default" : "outline"}>{apt.status}</Badge>
                        {apt.type === "video" && apt.meeting_link && (
                          <Button size="sm" variant="outline" className="text-xs" onClick={() => navigate(`/video-consultation?id=${apt.id}`)}>
                            <Video className="h-3 w-3 mr-1" /> Join Call
                          </Button>
                        )}
                      </div>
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
