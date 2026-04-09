import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, Mail, Phone, Building, Briefcase, Calendar, FileText } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function AdminDoctors() {
  const { allUsers, approveDoctor, refreshUsers } = useAuth();
  const doctors = allUsers.filter(u => u.role === 'doctor');
  const pending = doctors.filter(d => !d.approved);
  const approved = doctors.filter(d => d.approved);

  useEffect(() => { refreshUsers(); }, []);

  const handleApprove = async (id: string) => {
    await approveDoctor(id);
    toast.success("Doctor approved successfully!");
  };

  const viewLicense = async (url: string) => {
    const { data } = await supabase.storage.from('medical-licenses').createSignedUrl(url, 300);
    if (data?.signedUrl) {
      window.open(data.signedUrl, '_blank');
    } else {
      toast.error("Could not load license file");
    }
  };

  const DoctorCard = ({ doc }: { doc: typeof doctors[0] }) => (
    <Card className="shadow-card border-border/50 hover:shadow-elevated transition-shadow">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-display font-semibold text-foreground">{doc.name}</h3>
            <p className="text-sm text-muted-foreground">{doc.specialization || 'N/A'}</p>
          </div>
          <Badge variant={doc.approved ? 'default' : 'outline'} className={doc.approved ? 'bg-health-green' : 'text-health-orange border-health-orange'}>
            {doc.approved ? 'Approved' : 'Pending'}
          </Badge>
        </div>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          {doc.age && <p>Age: {doc.age} • Gender: {doc.gender || 'N/A'}</p>}
          <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{doc.email}</p>
          <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{doc.phone || 'N/A'}</p>
          <p className="flex items-center gap-2"><Briefcase className="h-3.5 w-3.5" />{doc.experience || 'N/A'}</p>
          <div className="flex items-start gap-2">
            <Building className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <div className="flex flex-wrap gap-1">
              {(doc.hospitals && doc.hospitals.length > 0) ? doc.hospitals.map(h => (
                <Badge key={h} variant="secondary" className="text-xs">{h}</Badge>
              )) : <span>N/A</span>}
            </div>
          </div>
          {doc.medicalLicenseUrl && (
            <button onClick={() => viewLicense(doc.medicalLicenseUrl!)} className="flex items-center gap-2 text-primary hover:underline cursor-pointer">
              <FileText className="h-3.5 w-3.5" />View Medical License
            </button>
          )}
        </div>
        {!doc.approved && (
          <Button onClick={() => handleApprove(doc.id)} size="sm" className="mt-4 w-full gradient-primary border-0 text-primary-foreground">
            <CheckCircle className="h-4 w-4 mr-2" />Approve Doctor
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold">👨‍⚕️ Manage Doctors</h1>
          <p className="text-muted-foreground text-sm mt-1">Review and approve doctor registrations</p>
        </div>

        {pending.length > 0 && (
          <div>
            <h2 className="text-lg font-display font-semibold mb-3 text-health-orange">Pending Approval ({pending.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pending.map(doc => <DoctorCard key={doc.id} doc={doc} />)}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-display font-semibold mb-3 text-health-green">Approved Doctors ({approved.length})</h2>
          {approved.length === 0 ? (
            <Card className="shadow-card border-border/50">
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No approved doctors yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approved.map(doc => <DoctorCard key={doc.id} doc={doc} />)}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
