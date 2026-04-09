import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Search, Mail, Phone, Building, Briefcase, FileText } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function AdminDoctorManagement() {
  const { allUsers, refreshUsers } = useAuth();
  const doctors = allUsers.filter(u => u.role === 'doctor');
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => { refreshUsers(); }, []);

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.hospitals?.some(h => h.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const viewLicense = async (url: string) => {
    const { data } = await supabase.storage.from('medical-licenses').createSignedUrl(url, 300);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank');
    else toast.error("Could not load license file");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">👨‍⚕️ Doctor Management</h1>
            <p className="text-muted-foreground text-sm mt-1">View all registered doctors</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search doctors..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10"><Users className="h-5 w-5 text-primary" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Total Doctors</p>
                <p className="text-xl font-display font-bold">{doctors.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-health-green/10"><Users className="h-5 w-5 text-health-green" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Approved</p>
                <p className="text-xl font-display font-bold">{doctors.filter(d => d.approved).length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-health-orange/10"><Users className="h-5 w-5 text-health-orange" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-display font-bold">{doctors.filter(d => !d.approved).length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg">All Doctors</CardTitle>
          </CardHeader>
          <CardContent>
            {filtered.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">{searchQuery ? 'No doctors match your search' : 'No doctors registered yet'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(doc => (
                  <div key={doc.id} className="p-4 rounded-xl border border-border/50 hover:shadow-card transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-display font-semibold text-foreground">{doc.name}</h3>
                      <Badge variant={doc.approved ? 'default' : 'outline'} className={doc.approved ? 'bg-health-green text-xs' : 'text-health-orange border-health-orange text-xs'}>
                        {doc.approved ? 'Approved' : 'Pending'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Briefcase className="h-3 w-3" />{doc.specialization || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><Mail className="h-3 w-3" />{doc.email}</span>
                      <span className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{doc.phone || 'N/A'}</span>
                      <span>Age: {doc.age || 'N/A'} • Gender: {doc.gender || 'N/A'}</span>
                      <span className="flex items-center gap-1.5"><Briefcase className="h-3 w-3" />Exp: {doc.experience || 'N/A'}</span>
                      {doc.medicalLicenseUrl && (
                        <button onClick={() => viewLicense(doc.medicalLicenseUrl!)} className="flex items-center gap-1.5 text-primary hover:underline">
                          <FileText className="h-3 w-3" />View License
                        </button>
                      )}
                    </div>
                    <div className="flex items-start gap-1.5 mt-1.5 text-sm text-muted-foreground">
                      <Building className="h-3 w-3 mt-0.5 shrink-0" />
                      <div className="flex flex-wrap gap-1">
                        {(doc.hospitals && doc.hospitals.length > 0) ? doc.hospitals.map(h => (
                          <Badge key={h} variant="secondary" className="text-xs">{h}</Badge>
                        )) : <span>N/A</span>}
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
