import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Target, Plus, TrendingUp, CheckCircle2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type HealthGoal = {
  id: string;
  goal_type: string;
  target_value: number;
  current_value: number | null;
  unit: string;
  deadline: string | null;
  status: string;
};

export default function Goals() {
  const [goals, setGoals] = useState<HealthGoal[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newGoal, setNewGoal] = useState({
    goal_type: "",
    target_value: "",
    current_value: "",
    unit: "",
    deadline: "",
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data, error } = await supabase
      .from("health_goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load goals");
    } else {
      setGoals(data || []);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const goalData = {
      user_id: user.id,
      goal_type: newGoal.goal_type,
      target_value: parseFloat(newGoal.target_value),
      current_value: newGoal.current_value ? parseFloat(newGoal.current_value) : null,
      unit: newGoal.unit,
      deadline: newGoal.deadline || null,
      status: "active",
    };

    const { error } = await supabase.from("health_goals").insert(goalData);

    if (error) {
      toast.error("Failed to add goal");
    } else {
      toast.success("Goal created successfully");
      setNewGoal({
        goal_type: "",
        target_value: "",
        current_value: "",
        unit: "",
        deadline: "",
      });
      setIsAdding(false);
      loadGoals();
    }
  };

  const updateProgress = async (id: string, newValue: string) => {
    const { error } = await supabase
      .from("health_goals")
      .update({ current_value: parseFloat(newValue) })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update progress");
    } else {
      toast.success("Progress updated");
      loadGoals();
    }
  };

  const toggleGoalStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "completed" : "active";
    const { error } = await supabase
      .from("health_goals")
      .update({ status: newStatus })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update goal");
    } else {
      toast.success(newStatus === "completed" ? "Goal completed!" : "Goal reactivated");
      loadGoals();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("health_goals").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete goal");
    } else {
      toast.success("Goal deleted");
      loadGoals();
    }
  };

  const calculateProgress = (goal: HealthGoal) => {
    if (!goal.current_value) return 0;
    return Math.min((goal.current_value / goal.target_value) * 100, 100);
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Health Goals</h1>
              <p className="text-muted-foreground mt-1">
                Set and track your health objectives
              </p>
            </div>
            <Button onClick={() => setIsAdding(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Goal
            </Button>
          </div>

          {isAdding && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Create New Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="goal_type">Goal Type</Label>
                    <Input
                      id="goal_type"
                      value={newGoal.goal_type}
                      onChange={(e) =>
                        setNewGoal({ ...newGoal, goal_type: e.target.value })
                      }
                      required
                      placeholder="e.g., Weight Loss, Steps per Day"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="target_value">Target Value</Label>
                      <Input
                        id="target_value"
                        type="number"
                        step="0.01"
                        value={newGoal.target_value}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, target_value: e.target.value })
                        }
                        required
                        placeholder="150"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit</Label>
                      <Input
                        id="unit"
                        value={newGoal.unit}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, unit: e.target.value })
                        }
                        required
                        placeholder="lbs, steps, minutes"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="current_value">Current Value (optional)</Label>
                      <Input
                        id="current_value"
                        type="number"
                        step="0.01"
                        value={newGoal.current_value}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, current_value: e.target.value })
                        }
                        placeholder="170"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="deadline">Deadline (optional)</Label>
                      <Input
                        id="deadline"
                        type="date"
                        value={newGoal.deadline}
                        onChange={(e) =>
                          setNewGoal({ ...newGoal, deadline: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">Create Goal</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsAdding(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div>
            <h2 className="text-2xl font-bold mb-4">Active Goals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeGoals.map((goal) => {
                const progress = calculateProgress(goal);
                return (
                  <Card key={goal.id} className="border-2">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Target className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle>{goal.goal_type}</CardTitle>
                            <CardDescription>
                              Target: {goal.target_value} {goal.unit}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => toggleGoalStatus(goal.id, goal.status)}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(goal.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">Progress</span>
                            <span className="text-sm text-muted-foreground">
                              {goal.current_value || 0} / {goal.target_value} {goal.unit}
                            </span>
                          </div>
                          <Progress value={progress} className="h-3" />
                          <p className="text-xs text-muted-foreground mt-2">
                            {progress.toFixed(1)}% complete
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="Update progress"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                const target = e.target as HTMLInputElement;
                                updateProgress(goal.id, target.value);
                                target.value = "";
                              }
                            }}
                          />
                        </div>
                        {goal.deadline && (
                          <p className="text-sm text-muted-foreground">
                            Deadline: {new Date(goal.deadline).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {activeGoals.length === 0 && (
                <Card className="col-span-full border-2 border-dashed">
                  <CardContent className="pt-6 text-center py-12">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No active goals. Create one to start tracking your progress!
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {completedGoals.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Completed Goals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedGoals.map((goal) => (
                  <Card key={goal.id} className="border-2 bg-secondary/5">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-secondary/10">
                            <CheckCircle2 className="h-5 w-5 text-secondary" />
                          </div>
                          <div>
                            <CardTitle>{goal.goal_type}</CardTitle>
                            <CardDescription>
                              Achieved: {goal.target_value} {goal.unit}
                            </CardDescription>
                          </div>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(goal.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
