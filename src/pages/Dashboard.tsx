import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Heart, TrendingUp, Calendar, Pill, Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [metricsCount, setMetricsCount] = useState(0);
  const [appointmentsCount, setAppointmentsCount] = useState(0);
  const [goalsCount, setGoalsCount] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const [metrics, appointments, goals] = await Promise.all([
      supabase.from("health_metrics").select("id", { count: "exact" }).eq("user_id", user.id),
      supabase.from("appointments").select("id", { count: "exact" }).eq("user_id", user.id).eq("is_completed", false),
      supabase.from("health_goals").select("id", { count: "exact" }).eq("user_id", user.id).eq("status", "active"),
    ]);

    setMetricsCount(metrics.count || 0);
    setAppointmentsCount(appointments.count || 0);
    setGoalsCount(goals.count || 0);
  };

  const quickStats = [
    {
      title: "Health Metrics",
      value: metricsCount,
      description: "Total recorded",
      icon: Activity,
      color: "text-primary",
      link: "/metrics",
    },
    {
      title: "Active Goals",
      value: goalsCount,
      description: "In progress",
      icon: TrendingUp,
      color: "text-secondary",
      link: "/goals",
    },
    {
      title: "Upcoming Appointments",
      value: appointmentsCount,
      description: "Scheduled",
      icon: Calendar,
      color: "text-accent",
      link: "/appointments",
    },
  ];

  const quickActions = [
    {
      title: "Emergency Contacts",
      description: "Quick access to emergency numbers",
      icon: Phone,
      link: "/emergency",
      variant: "destructive" as const,
    },
    {
      title: "Track Metrics",
      description: "Record your health data",
      icon: Activity,
      link: "/metrics",
      variant: "default" as const,
    },
    {
      title: "Medications",
      description: "Manage your prescriptions",
      icon: Pill,
      link: "/drugs",
      variant: "secondary" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          {/* Hero Section */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-secondary p-8 text-primary-foreground">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="h-12 w-12 animate-pulse-glow" />
                <div>
                  <h1 className="text-4xl font-bold">Welcome to My Health Check</h1>
                  <p className="text-primary-foreground/90 mt-2">
                    Your personal health companion for a better lifestyle
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Link key={index} to={stat.link}>
                  <Card className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Card key={index} className="border-2">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${
                          action.variant === 'destructive' ? 'bg-destructive/10' :
                          action.variant === 'secondary' ? 'bg-secondary/10' :
                          'bg-primary/10'
                        }`}>
                          <Icon className={`h-6 w-6 ${
                            action.variant === 'destructive' ? 'text-destructive' :
                            action.variant === 'secondary' ? 'text-secondary' :
                            'text-primary'
                          }`} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{action.title}</CardTitle>
                          <CardDescription>{action.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Link to={action.link}>
                        <Button variant={action.variant} className="w-full">
                          Go to {action.title}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Health Tips */}
          <Card className="border-2 bg-gradient-to-br from-primary/5 to-secondary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-secondary" />
                Daily Health Tip
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">
                Stay hydrated! Aim to drink at least 8 glasses of water throughout the day to maintain optimal health.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
