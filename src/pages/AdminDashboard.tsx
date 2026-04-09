import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Users, UserCheck, Clock } from "lucide-react";

export default function AdminDashboard() {
  const { allUsers } = useAuth();
  const doctors = allUsers.filter(u => u.role === 'doctor');
  const patients = allUsers.filter(u => u.role === 'patient');
  const pendingDoctors = doctors.filter(d => !d.approved);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold">Admin Dashboard 🛡️</h1>
          <p className="text-muted-foreground text-sm mt-1">System overview and management</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Doctors", value: doctors.length.toString(), icon: UserCheck, color: "text-primary", bg: "bg-primary/10" },
            { label: "Total Patients", value: patients.length.toString(), icon: Users, color: "text-health-green", bg: "bg-health-green/10" },
            { label: "Pending Approvals", value: pendingDoctors.length.toString(), icon: Clock, color: "text-health-orange", bg: "bg-health-orange/10" },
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

        {pendingDoctors.length > 0 && (
          <Card className="shadow-card border-border/50 border-l-4 border-l-health-orange">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-health-orange" />Pending Doctor Approvals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingDoctors.map(d => (
                <div key={d.id} className="p-3 rounded-lg border border-border/50 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-foreground">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialization} • {d.hospital}</p>
                  </div>
                  <Badge variant="outline" className="text-health-orange">Pending</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
