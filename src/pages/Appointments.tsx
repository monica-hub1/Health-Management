import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Plus, Clock, MapPin, CheckCircle2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type Appointment = {
  id: string;
  title: string;
  appointment_date: string;
  location: string | null;
  notes: string | null;
  reminder_minutes: number;
  is_completed: boolean;
};

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    title: "",
    appointment_date: "",
    location: "",
    notes: "",
    reminder_minutes: 30,
  });

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data, error } = await supabase
      .from("appointments")
      .select("*")
      .eq("user_id", user.id)
      .order("appointment_date", { ascending: true });

    if (error) {
      toast.error("Failed to load appointments");
    } else {
      setAppointments(data || []);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { error } = await supabase.from("appointments").insert({
      user_id: user.id,
      ...newAppointment,
    });

    if (error) {
      toast.error("Failed to add appointment");
    } else {
      toast.success("Appointment added successfully");
      setNewAppointment({
        title: "",
        appointment_date: "",
        location: "",
        notes: "",
        reminder_minutes: 30,
      });
      setIsAdding(false);
      loadAppointments();
    }
  };

  const toggleComplete = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("appointments")
      .update({ is_completed: !currentStatus })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update appointment");
    } else {
      toast.success(currentStatus ? "Appointment marked as incomplete" : "Appointment completed!");
      loadAppointments();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("appointments").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete appointment");
    } else {
      toast.success("Appointment deleted");
      loadAppointments();
    }
  };

  const upcomingAppointments = appointments.filter((apt) => !apt.is_completed);
  const completedAppointments = appointments.filter((apt) => apt.is_completed);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Appointments</h1>
              <p className="text-muted-foreground mt-1">
                Manage your medical appointments and reminders
              </p>
            </div>
            <Button onClick={() => setIsAdding(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Appointment
            </Button>
          </div>

          {isAdding && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Schedule New Appointment</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={newAppointment.title}
                      onChange={(e) =>
                        setNewAppointment({ ...newAppointment, title: e.target.value })
                      }
                      required
                      placeholder="Annual checkup"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date & Time</Label>
                    <Input
                      id="date"
                      type="datetime-local"
                      value={newAppointment.appointment_date}
                      onChange={(e) =>
                        setNewAppointment({
                          ...newAppointment,
                          appointment_date: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={newAppointment.location}
                      onChange={(e) =>
                        setNewAppointment({ ...newAppointment, location: e.target.value })
                      }
                      placeholder="Medical Center"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reminder">Reminder (minutes before)</Label>
                    <Input
                      id="reminder"
                      type="number"
                      value={newAppointment.reminder_minutes}
                      onChange={(e) =>
                        setNewAppointment({
                          ...newAppointment,
                          reminder_minutes: parseInt(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={newAppointment.notes}
                      onChange={(e) =>
                        setNewAppointment({ ...newAppointment, notes: e.target.value })
                      }
                      placeholder="Bring insurance card, fasting required..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">Save Appointment</Button>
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
            <h2 className="text-2xl font-bold mb-4">Upcoming Appointments</h2>
            <div className="space-y-4">
              {upcomingAppointments.map((apt) => (
                <Card key={apt.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-primary" />
                          {apt.title}
                        </CardTitle>
                        <CardDescription className="mt-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            {new Date(apt.appointment_date).toLocaleString("en-US", {
                              dateStyle: "long",
                              timeStyle: "short",
                            })}
                          </div>
                          {apt.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {apt.location}
                            </div>
                          )}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => toggleComplete(apt.id, apt.is_completed)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(apt.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  {apt.notes && (
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{apt.notes}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
              {upcomingAppointments.length === 0 && (
                <Card className="border-2 border-dashed">
                  <CardContent className="pt-6 text-center py-12">
                    <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No upcoming appointments scheduled</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {completedAppointments.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Completed Appointments</h2>
              <div className="space-y-4">
                {completedAppointments.map((apt) => (
                  <Card key={apt.id} className="border-2 opacity-60">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-secondary" />
                            {apt.title}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {new Date(apt.appointment_date).toLocaleString()}
                          </CardDescription>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(apt.id)}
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
