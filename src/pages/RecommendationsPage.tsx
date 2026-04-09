import { useLocation } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Utensils, Dumbbell, Clock, Flame } from "lucide-react";

const dietPlans: Record<string, { meal: string; foods: string[]; time: string; calories: string }[]> = {
  default: [
    { meal: "Breakfast", foods: ["Oatmeal with berries", "Green tea", "Boiled eggs"], time: "7:00 AM", calories: "350 kcal" },
    { meal: "Lunch", foods: ["Grilled chicken salad", "Brown rice", "Vegetable soup"], time: "12:30 PM", calories: "550 kcal" },
    { meal: "Snack", foods: ["Mixed nuts", "Apple slices", "Yogurt"], time: "4:00 PM", calories: "200 kcal" },
    { meal: "Dinner", foods: ["Steamed fish", "Quinoa", "Steamed broccoli"], time: "7:00 PM", calories: "450 kcal" },
  ],
};

const workoutPlans: Record<string, { exercise: string; duration: string; intensity: string; calories: string }[]> = {
  default: [
    { exercise: "Morning Walk", duration: "30 mins", intensity: "Low", calories: "150 kcal" },
    { exercise: "Yoga / Stretching", duration: "20 mins", intensity: "Low", calories: "100 kcal" },
    { exercise: "Light Cardio", duration: "15 mins", intensity: "Medium", calories: "200 kcal" },
    { exercise: "Breathing Exercises", duration: "10 mins", intensity: "Low", calories: "30 kcal" },
  ],
};

export default function RecommendationsPage() {
  const location = useLocation();
  const disease = (location.state as any)?.disease || "General Wellness";

  const diet = dietPlans.default;
  const workout = workoutPlans.default;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Utensils className="h-6 w-6 text-health-green" />Diet & Workout Plan
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Recommendations for: <span className="font-medium text-primary">{disease}</span></p>
        </div>

        {/* Diet */}
        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Utensils className="h-5 w-5 text-health-green" />Recommended Diet Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {diet.map((item, i) => (
              <div key={i} className="p-4 rounded-xl border border-border/50 hover:shadow-card transition-shadow bg-accent/30">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-display font-semibold text-foreground">{item.meal}</h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />{item.time}
                  </div>
                </div>
                <ul className="space-y-1">
                  {item.foods.map((f, j) => (
                    <li key={j} className="text-sm text-muted-foreground flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-health-green" />{f}
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center gap-1 text-xs text-health-orange">
                  <Flame className="h-3 w-3" />{item.calories}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Workout */}
        <Card className="shadow-card border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" />Recommended Workout Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workout.map((item, i) => (
              <div key={i} className="p-4 rounded-xl border border-border/50 hover:shadow-card transition-shadow bg-health-light-blue/50">
                <h3 className="font-display font-semibold text-foreground mb-1">{item.exercise}</h3>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{item.duration}</span>
                  <span>Intensity: {item.intensity}</span>
                  <span className="flex items-center gap-1 text-health-orange"><Flame className="h-3 w-3" />{item.calories}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
