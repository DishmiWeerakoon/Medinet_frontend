import { useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stethoscope, ShieldAlert, Info, Utensils, Dumbbell } from "lucide-react";

export default function DiseaseResultPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    symptoms?: string[];
    apiResult?: {
      predictions?: Array<{
        group: string;
        group_probability: number;
        diseases: Array<{
          name: string;
          probability: number;
          description: string;
          diet: string[];
          medication: string[];
        }>;
      }>;
    };
  } | null;

  const symptoms = state?.symptoms || ["Headache", "Fever"];
  const results = state?.apiResult?.predictions || [];

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-health-orange" />
            Disease Analysis Results
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Based on your reported symptoms
          </p>
        </div>

        <Card className="shadow-card border-border/50 bg-health-light-blue/30">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              Reported Symptoms:
            </p>
            <div className="flex flex-wrap gap-2">
              {symptoms.map((s, i) => (
                <Badge key={i} variant="secondary" className="px-3 py-1">
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {results.map((group, i) => (
            <div key={i} className="space-y-3">
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold capitalize text-foreground">
                        {group.group}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Possible disease category
                      </p>
                    </div>
                    <Badge>
                      {Math.round(group.group_probability * 100)}% match
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {group.diseases.map((d, k) => (
                <Card
                  key={`${i}-${k}`}
                  className="shadow-card border-border/50 hover:shadow-elevated transition-shadow"
                >
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Stethoscope className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-display font-semibold text-foreground text-lg capitalize">
                            {d.name}
                          </h3>
                          
                         
                          
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">
                      {d.description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                          <Utensils className="h-3.5 w-3.5 text-health-green" />
                          Diet Recommendations
                        </p>
                        <ul className="space-y-1">
                          {d.diet.map((item, j) => (
                            <li
                              key={j}
                              className="text-xs text-muted-foreground flex items-center gap-2"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-health-green flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                          <Dumbbell className="h-3.5 w-3.5 text-health-blue" />
                          Medication Suggestions
                        </p>
                        <ul className="space-y-1">
                          {d.medication.map((item, j) => (
                            <li
                              key={j}
                              className="text-xs text-muted-foreground flex items-center gap-2"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-health-blue flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/symptoms")}>
            Check Other Symptoms
          </Button>
          <Button
            className="gradient-primary border-0 text-primary-foreground"
            onClick={() => navigate("/appointments")}
          >
            Book Appointment
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}