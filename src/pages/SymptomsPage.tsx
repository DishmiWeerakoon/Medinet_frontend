import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
const API_URL = import.meta.env.VITE_PREDICT_API_URL;

export default function SymptomsPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [allSymptoms, setAllSymptoms] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadSymptoms = async () => {
      try {
        //const response = await fetch("http://127.0.0.1:8000/symptoms");
        const response = await fetch(`${API_URL}/symptoms`);
        const data = await response.json();
        setAllSymptoms(data.symptoms || []);
      } catch (error) {
        console.error("Failed to load symptoms:", error);
      }
    };

    loadSymptoms();
  }, []);

  useEffect(() => {
    const loadSuggestions = async () => {
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }

      try {
        const response = await fetch(
          //`http://127.0.0.1:8000/symptom-suggestions?q=${encodeURIComponent(query)}`
          `${API_URL}/symptom-suggestions?q=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        const filteredSuggestions = (data.suggestions || []).filter(
          (s: string) => !selected.includes(s)
        );
        setSuggestions(filteredSuggestions);
      } catch (error) {
        console.error("Failed to load suggestions:", error);
        setSuggestions([]);
      }
    };

    loadSuggestions();
  }, [query, selected]);

  const addSymptom = (s: string) => {
    setSelected((p) => [...p, s]);
    setQuery("");
    setSuggestions([]);
  };

  const removeSymptom = (s: string) => {
    setSelected((p) => p.filter((x) => x !== s));
  };

  const analyzeSymptoms = async () => {
    try {
      //const response = await fetch("http://127.0.0.1:8000/predict", {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symptoms: selected,
        }),
      });

      const data = await response.json();

      navigate("/disease-results", {
        state: {
          symptoms: selected,
          apiResult: data,
        },
      });
    } catch (error) {
      console.error("Prediction failed:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Search className="h-6 w-6 text-primary" />
            Symptom Checker
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Search and select your symptoms to find possible conditions
          </p>
        </div>

        <Card className="shadow-card border-border/50">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Type a symptom..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {suggestions.length > 0 && (
              <div className="mt-2 border rounded-lg overflow-hidden">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => addSymptom(s)}
                    className="w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors border-b last:border-0"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {selected.map((s) => (
                  <Badge
                    key={s}
                    variant="secondary"
                    className="cursor-pointer px-3 py-1.5 hover:bg-destructive/10 hover:text-destructive transition-colors"
                    onClick={() => removeSymptom(s)}
                  >
                    {s} ✕
                  </Badge>
                ))}
              </div>
            )}

            <Button
              onClick={analyzeSymptoms}
              disabled={selected.length < 2}
              className="w-full mt-4 gradient-primary border-0 text-primary-foreground"
            >
              Analyze Symptoms
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border/50">
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-health-orange" />
              Common Symptoms
            </p>
            <div className="flex flex-wrap gap-2">
              {allSymptoms.slice(0, 12).map((s) => (
                <Badge
                  key={s}
                  variant="outline"
                  className={`cursor-pointer px-3 py-1.5 transition-colors ${
                    selected.includes(s)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "hover:bg-muted"
                  }`}
                  onClick={() =>
                    selected.includes(s) ? removeSymptom(s) : addSymptom(s)
                  }
                >
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}