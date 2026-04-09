import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Save } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ ...user });

  const update = (key: string, val: string) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleSave = () => {
    updateProfile(form);
    toast.success("Profile updated!");
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <User className="h-6 w-6 text-primary" />My Profile
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your personal information</p>
        </div>

        <Card className="shadow-card border-border/50">
          <CardHeader>
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={form.name || ""} onChange={e => update('name', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={form.email || ""} disabled className="bg-muted" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.phone || ""} onChange={e => update('phone', e.target.value)} />
              </div>
              {user?.role === 'patient' && (
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input type="number" value={form.age || ""} onChange={e => update('age', e.target.value)} />
                </div>
              )}
            </div>
            {user?.role === 'patient' && (
              <>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={form.gender || ""} onValueChange={v => update('gender', v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Medical Conditions</Label>
                  <Textarea value={form.medicalConditions || ""} onChange={e => update('medicalConditions', e.target.value)} />
                </div>
              </>
            )}
            {user?.role === 'doctor' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Specialization</Label>
                  <Input value={form.specialization || ""} onChange={e => update('specialization', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Hospital</Label>
                  <Input value={form.hospital || ""} onChange={e => update('hospital', e.target.value)} />
                </div>
              </div>
            )}
            <Button onClick={handleSave} className="gradient-primary border-0 text-primary-foreground">
              <Save className="h-4 w-4 mr-2" />Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
