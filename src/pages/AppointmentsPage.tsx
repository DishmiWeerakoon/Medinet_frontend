import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Video, Building, Calendar, Clock, Stethoscope, User } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { SPECIALIZATIONS, findSpecializationLabel, normalizeSpecialization } from "@/lib/specializations";

const specializations = [...SPECIALIZATIONS];

interface DoctorOption {
  id: string;
  name: string;
  specialization: string;
  hospitals: string[];
}

interface DoctorProfileRow {
  user_id: string;
  name: string;
  specialization: string | null;
  hospitals: unknown;
}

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

export default function AppointmentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedSpecialization, setSelectedSpecialization] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [appointmentType, setAppointmentType] = useState("");
  const [selectedHospital, setSelectedHospital] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [booking, setBooking] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Fetch approved doctors by specialization
  useEffect(() => {
    if (!selectedSpecialization) {
      setDoctors([]);
      setSelectedDoctor("");
      return;
    }
    setLoadingDoctors(true);
    setSelectedDoctor("");
    setAppointmentType("");
    setSelectedHospital("");

    const fetchDoctors = async () => {
      // Get doctor role user_ids
      const { data: roles } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "doctor");

      if (!roles?.length) { setDoctors([]); setLoadingDoctors(false); return; }

      const doctorIds = roles.map(r => r.user_id);
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("user_id, name, specialization, hospitals")
        .eq("approved", true)
        .in("user_id", doctorIds);

      if (error) {
        console.error(error);
        setDoctors([]);
        setLoadingDoctors(false);
        return;
      }

      const mapped: DoctorOption[] = ((profiles as DoctorProfileRow[] | null) || [])
        .filter((p) => normalizeSpecialization(p.specialization) === normalizeSpecialization(selectedSpecialization))
        .map(p => {
        let hospitals: string[] = [];
        if (Array.isArray(p.hospitals)) hospitals = p.hospitals as string[];
        else if (typeof p.hospitals === "string") {
          try { hospitals = JSON.parse(p.hospitals); } catch { hospitals = []; }
        }
        return {
          id: p.user_id,
          name: p.name,
          specialization: findSpecializationLabel(p.specialization),
          hospitals,
        };
      });
      setDoctors(mapped);
      setLoadingDoctors(false);
    };
    fetchDoctors();
  }, [selectedSpecialization]);

  // Fetch patient's appointments
  useEffect(() => {
    if (!user) return;
    const fetchAppointments = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("id, doctor_name, doctor_specialization, type, hospital, appointment_date, appointment_time, status, meeting_link")
        .eq("patient_id", user.id)
        .order("appointment_date", { ascending: true });
      setAppointments((data as Appointment[]) || []);
    };
    fetchAppointments();
  }, [user]);

  const selectedDoctorObj = doctors.find(d => d.id === selectedDoctor);
  const doctorHospitals = selectedDoctorObj?.hospitals || [];

  const resetForm = () => {
    setSelectedSpecialization("");
    setSelectedDoctor("");
    setAppointmentType("");
    setSelectedHospital("");
    setDate("");
    setTime("");
  };

  const bookAppointment = async () => {
    if (!selectedSpecialization || !selectedDoctor || !appointmentType || !date || !time) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (appointmentType === "hospital" && !selectedHospital) {
      toast.error("Please select a hospital");
      return;
    }

    if (!user || !selectedDoctorObj) return;

    setBooking(true);

    try {
      const appointmentDate = new Date(`${date}T${time}`).toISOString();
      const isVideo = appointmentType === "video";

      const appointmentId = crypto.randomUUID();
      const meetingLink = isVideo ? `/video-consultation?id=${appointmentId}` : null;

      const { error } = await supabase
        .from("appointments")
        .insert({
          id: appointmentId,
          patient_id: user.id,
          patient_name: user.name,
          patient_email: user.email,
          doctor_id: selectedDoctor,
          doctor_name: selectedDoctorObj.name,
          doctor_specialization:
            selectedDoctorObj.specialization || selectedSpecialization,
          type: isVideo ? "video" : "hospital",
          hospital: isVideo ? null : selectedHospital,
          appointment_date: appointmentDate,
          appointment_time: time,
          status: "pending",
          meeting_link: meetingLink,
        } as any);

      if (error) {
        console.error("Booking error:", error);
        toast.error("Failed to book appointment");
        return;
      }

      toast.success("Appointment booked successfully!");
      resetForm();

      const { data } = await supabase
        .from("appointments")
        .select(
          "id, doctor_name, doctor_specialization, type, hospital, appointment_date, appointment_time, status, meeting_link"
        )
        .eq("patient_id", user.id)
        .order("appointment_date", { ascending: true });

      setAppointments((data as Appointment[]) || []);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setBooking(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />Book Appointment
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Schedule an appointment with a doctor</p>
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />Appointment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Step 1: Specialization */}
            <div className="space-y-2">
              <Label>Step 1: Specialization *</Label>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger><SelectValue placeholder="Choose specialization" /></SelectTrigger>
                <SelectContent>
                  {specializations.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Step 2: Doctor */}
            {selectedSpecialization && (
              <div className="space-y-2">
                <Label>Step 2: Doctor *</Label>
                {loadingDoctors ? (
                  <p className="text-sm text-muted-foreground">Loading doctors...</p>
                ) : doctors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No approved doctors found for {selectedSpecialization}</p>
                ) : (
                  <Select value={selectedDoctor} onValueChange={(v) => { setSelectedDoctor(v); setAppointmentType(""); setSelectedHospital(""); }}>
                    <SelectTrigger><SelectValue placeholder="Choose doctor" /></SelectTrigger>
                    <SelectContent>
                      {doctors.map(d => (
                        <SelectItem key={d.id} value={d.id}>
                          <span className="flex items-center gap-2"><User className="h-3 w-3" />{d.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {/* Step 3: Appointment Type */}
            {selectedDoctor && (
              <div className="space-y-2">
                <Label>Step 3: Appointment Type *</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => { setAppointmentType("hospital"); setSelectedHospital(""); }}
                    className={`p-4 rounded-xl border text-center transition-all ${appointmentType === "hospital" ? "border-primary bg-primary/5 shadow-card" : "border-border hover:border-primary/50"}`}>
                    <Building className="h-6 w-6 mx-auto mb-1 text-primary" />
                    <span className="text-sm font-medium">Hospital Visit</span>
                  </button>
                  <button onClick={() => { setAppointmentType("video"); setSelectedHospital(""); }}
                    className={`p-4 rounded-xl border text-center transition-all ${appointmentType === "video" ? "border-secondary bg-secondary/5 shadow-card" : "border-border hover:border-secondary/50"}`}>
                    <Video className="h-6 w-6 mx-auto mb-1 text-secondary" />
                    <span className="text-sm font-medium">Video Call</span>
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Hospital (only for hospital visit) */}
            {appointmentType === "hospital" && doctorHospitals.length > 0 && (
              <div className="space-y-2">
                <Label>Step 4: Hospital *</Label>
                <Select value={selectedHospital} onValueChange={setSelectedHospital}>
                  <SelectTrigger><SelectValue placeholder="Choose hospital" /></SelectTrigger>
                  <SelectContent>
                    {doctorHospitals.map(h => (
                      <SelectItem key={h} value={h}>
                        <span className="flex items-center gap-2"><Building className="h-3 w-3" />{h}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Step 5: Date and Time */}
            {appointmentType && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>{appointmentType === "hospital" ? "Step 5" : "Step 4"}: Date *</Label>
                  <Input type="date" value={date} onChange={e => setDate(e.target.value)} min={new Date().toISOString().split("T")[0]} />
                </div>
                <div className="space-y-2">
                  <Label>Time *</Label>
                  <Input type="time" value={time} onChange={e => setTime(e.target.value)} />
                </div>
              </div>
            )}

            {appointmentType && (
              <Button onClick={bookAppointment} disabled={booking} className="w-full gradient-primary border-0 text-primary-foreground font-medium">
                {booking ? "Booking..." : "Book Appointment"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Patient's Appointments */}
        {appointments.length > 0 && (
          <Card className="shadow-card border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />My Appointments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {appointments.map(apt => (
                <div key={apt.id} className="p-3 rounded-lg border border-border/50 hover:shadow-card transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm text-foreground">{apt.doctor_name}</p>
                      <p className="text-xs text-muted-foreground">{apt.doctor_specialization} • {apt.type === "hospital" ? apt.hospital : "Video Call"}</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <Badge variant={apt.status === "pending" ? "default" : "outline"} className="text-xs">{apt.status}</Badge>
                      <p className="text-xs text-muted-foreground">{new Date(apt.appointment_date).toLocaleDateString()} {apt.appointment_time}</p>
                      {apt.type === "video" && apt.meeting_link && (
                        <Button size="sm" variant="outline" className="text-xs mt-1" onClick={() => navigate(`/video-consultation?id=${apt.id}`)}>
                          <Video className="h-3 w-3 mr-1" /> Join Video Call
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
