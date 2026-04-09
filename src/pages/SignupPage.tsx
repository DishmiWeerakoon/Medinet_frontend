import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Stethoscope, User, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SPECIALIZATIONS } from "@/lib/specializations";

const HOSPITALS = [
  "Lanka Hospitals – Colombo", "Durdans Hospital – Colombo", "Nawaloka Hospital – Colombo",
  "Asiri Central Hospital – Colombo", "Asiri Surgical Hospital – Colombo", "Asiri Hospital Kandy",
  "Hemas Hospitals – Wattala", "Hemas Hospitals – Thalawathugoda",
  "Neville Fernando Teaching Hospital – Malabe", "Ninewells Hospital – Colombo",
  "Western Hospital – Colombo", "Park Hospital – Colombo",
  "Santa Dora Hospital – Battaramulla", "Kings Hospital – Colombo",
  "Melsta Hospital – Colombo", "Nawaloka Hospital – Negombo",
  "Cooperative Hospital – Kurunegala", "Central Hospital – Kurunegala", "Royal Hospital – Kandy",
];

export default function SignupPage() {
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [form, setForm] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [selectedHospitals, setSelectedHospitals] = useState<string[]>([]);
  const [otherHospital, setOtherHospital] = useState("");
  const [showOtherHospital, setShowOtherHospital] = useState(false);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const update = (key: string, val: string) => setForm((p: any) => ({ ...p, [key]: val }));

  const toggleHospital = (hospital: string) => {
    setSelectedHospitals(prev =>
      prev.includes(hospital) ? prev.filter(h => h !== hospital) : [...prev, hospital]
    );
  };

  const toggleOther = () => {
    setShowOtherHospital(prev => !prev);
    if (showOtherHospital) setOtherHospital("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'doctor' && !form.specialization) {
      toast.error("Please select a specialization");
      return;
    }
    if (role === 'doctor' && selectedHospitals.length === 0 && !otherHospital) {
      toast.error("Please select at least one hospital");
      return;
    }
    setIsLoading(true);
    try {
      const hospitals = [...selectedHospitals];
      if (showOtherHospital && otherHospital.trim()) {
        hospitals.push(otherHospital.trim());
      }

      const result = await signup({
        ...form,
        role,
        hospitals: role === 'doctor' ? hospitals : undefined,
      });

      if (result.success && result.userId && role === 'doctor' && licenseFile) {
        const fileExt = licenseFile.name.split('.').pop();
        const filePath = `${result.userId}/license.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('medical-licenses')
          .upload(filePath, licenseFile);

        if (!uploadError) {
          await supabase.from('profiles').update({
            medical_license_url: filePath,
          }).eq('user_id', result.userId);
        }
      }

      if (result.success) {
        toast.success(result.message);
        if (role === 'doctor') {
          navigate('/login');
        }
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg animate-fade-in">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl gradient-primary mb-3">
            <Stethoscope className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Join MediNet today</p>
        </div>
        <Card className="shadow-elevated border-border/50">
          <CardContent className="pt-6">
            <Tabs value={role} onValueChange={(v) => setRole(v as any)} className="mb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="patient" className="flex items-center gap-2">
                  <User className="h-4 w-4" />Patient
                </TabsTrigger>
                <TabsTrigger value="doctor" className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4" />Doctor
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input placeholder="John Doe" required onChange={e => update('name', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" placeholder="john@email.com" required onChange={e => update('email', e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Password</Label>
                  <Input type="password" placeholder="••••••••" required onChange={e => update('password', e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Phone</Label>
                  <Input type="tel" placeholder="+94 77 123 4567" onChange={e => update('phone', e.target.value)} />
                </div>
              </div>

              {role === 'patient' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Age</Label>
                      <Input type="number" placeholder="25" onChange={e => update('age', e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Gender</Label>
                      <Select onValueChange={v => update('gender', v)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Medical Conditions (optional)</Label>
                    <Textarea placeholder="Any existing conditions..." onChange={e => update('medicalConditions', e.target.value)} />
                  </div>
                </>
              )}

              {role === 'doctor' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Age</Label>
                      <Input type="number" placeholder="35" required onChange={e => update('age', e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Gender</Label>
                      <Select onValueChange={v => update('gender', v)} required>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Specialization *</Label>
                    <Select onValueChange={v => update('specialization', v)} required>
                      <SelectTrigger><SelectValue placeholder="Select specialization" /></SelectTrigger>
                      <SelectContent>
                        {SPECIALIZATIONS.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Experience</Label>
                      <Input placeholder="5 years" onChange={e => update('experience', e.target.value)} />
                    </div>
                  </div>

                  {/* Hospital multi-select */}
                  <div className="space-y-2">
                    <Label>Hospitals *</Label>
                    <div className="max-h-40 overflow-y-auto border border-border rounded-md p-2 space-y-1.5">
                      {HOSPITALS.map(h => (
                        <div key={h} className="flex items-center gap-2">
                          <Checkbox
                            id={h}
                            checked={selectedHospitals.includes(h)}
                            onCheckedChange={() => toggleHospital(h)}
                          />
                          <label htmlFor={h} className="text-sm cursor-pointer">{h}</label>
                        </div>
                      ))}
                      <div className="flex items-center gap-2 border-t border-border pt-1.5">
                        <Checkbox id="other-hospital" checked={showOtherHospital} onCheckedChange={toggleOther} />
                        <label htmlFor="other-hospital" className="text-sm cursor-pointer font-medium">Other</label>
                      </div>
                    </div>
                    {showOtherHospital && (
                      <Input placeholder="Enter hospital name" value={otherHospital} onChange={e => setOtherHospital(e.target.value)} />
                    )}
                    {selectedHospitals.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedHospitals.map(h => (
                          <Badge key={h} variant="secondary" className="text-xs flex items-center gap-1">
                            {h.length > 30 ? h.slice(0, 30) + '…' : h}
                            <X className="h-3 w-3 cursor-pointer" onClick={() => toggleHospital(h)} />
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Medical license upload */}
                  <div className="space-y-1.5">
                    <Label>Medical License (upload)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={e => setLicenseFile(e.target.files?.[0] || null)}
                        className="text-sm"
                      />
                      {licenseFile && (
                        <Badge variant="outline" className="text-xs whitespace-nowrap">
                          <Upload className="h-3 w-3 mr-1" />{licenseFile.name.slice(0, 20)}
                        </Badge>
                      )}
                    </div>
                  </div>
                </>
              )}

              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground font-medium mt-2" disabled={isLoading}>
                {isLoading ? "Please wait..." : role === 'doctor' ? 'Submit for Approval' : 'Create Account'}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
