import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pill, Plus, Calendar, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type DrugInfo = {
  id: string;
  drug_name: string;
  dosage: string;
  frequency: string;
  start_date: string;
  end_date: string | null;
  notes: string | null;
};

export default function Drugs() {
  const [drugs, setDrugs] = useState<DrugInfo[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newDrug, setNewDrug] = useState({
    drug_name: "",
    dosage: "",
    frequency: "",
    start_date: "",
    end_date: "",
    notes: "",
  });

  useEffect(() => {
    loadDrugs();
  }, []);

  const loadDrugs = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data, error } = await supabase
      .from("drug_information")
      .select("*")
      .eq("user_id", user.id)
      .order("start_date", { ascending: false });

    if (error) {
      toast.error("Failed to load medications");
    } else {
      setDrugs(data || []);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const drugData = {
      ...newDrug,
      user_id: user.id,
      end_date: newDrug.end_date || null,
    };

    const { error } = await supabase.from("drug_information").insert(drugData);

    if (error) {
      toast.error("Failed to add medication");
    } else {
      toast.success("Medication added successfully");
      setNewDrug({
        drug_name: "",
        dosage: "",
        frequency: "",
        start_date: "",
        end_date: "",
        notes: "",
      });
      setIsAdding(false);
      loadDrugs();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("drug_information").delete().eq("id", id);

    if (error) {
      toast.error("Failed to delete medication");
    } else {
      toast.success("Medication deleted");
      loadDrugs();
    }
  };

  const isActiveMedication = (drug: DrugInfo) => {
    if (!drug.end_date) return true;
    return new Date(drug.end_date) >= new Date();
  };

  const activeDrugs = drugs.filter(isActiveMedication);
  const pastDrugs = drugs.filter((d) => !isActiveMedication(d));

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Medications</h1>
              <p className="text-muted-foreground mt-1">
                Track your prescriptions and medication schedule
              </p>
            </div>
            <Button onClick={() => setIsAdding(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Medication
            </Button>
          </div>

          {isAdding && (
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Add New Medication</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="drug_name">Medication Name</Label>
                    <Input
                      id="drug_name"
                      value={newDrug.drug_name}
                      onChange={(e) =>
                        setNewDrug({ ...newDrug, drug_name: e.target.value })
                      }
                      required
                      placeholder="e.g., Aspirin"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dosage">Dosage</Label>
                      <Input
                        id="dosage"
                        value={newDrug.dosage}
                        onChange={(e) =>
                          setNewDrug({ ...newDrug, dosage: e.target.value })
                        }
                        required
                        placeholder="e.g., 100mg"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="frequency">Frequency</Label>
                      <Input
                        id="frequency"
                        value={newDrug.frequency}
                        onChange={(e) =>
                          setNewDrug({ ...newDrug, frequency: e.target.value })
                        }
                        required
                        placeholder="e.g., Twice daily"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start_date">Start Date</Label>
                      <Input
                        id="start_date"
                        type="date"
                        value={newDrug.start_date}
                        onChange={(e) =>
                          setNewDrug({ ...newDrug, start_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end_date">End Date (optional)</Label>
                      <Input
                        id="end_date"
                        type="date"
                        value={newDrug.end_date}
                        onChange={(e) =>
                          setNewDrug({ ...newDrug, end_date: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={newDrug.notes}
                      onChange={(e) =>
                        setNewDrug({ ...newDrug, notes: e.target.value })
                      }
                      placeholder="Take with food, potential side effects..."
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">Save Medication</Button>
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
            <h2 className="text-2xl font-bold mb-4">Active Medications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeDrugs.map((drug) => (
                <Card key={drug.id} className="border-2">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-secondary/10">
                          <Pill className="h-5 w-5 text-secondary" />
                        </div>
                        <div>
                          <CardTitle>{drug.drug_name}</CardTitle>
                          <CardDescription>
                            {drug.dosage} • {drug.frequency}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(drug.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        Started: {new Date(drug.start_date).toLocaleDateString()}
                      </div>
                      {drug.end_date && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Ends: {new Date(drug.end_date).toLocaleDateString()}
                        </div>
                      )}
                      {drug.notes && (
                        <p className="text-muted-foreground mt-2 pt-2 border-t">
                          {drug.notes}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {activeDrugs.length === 0 && (
                <Card className="col-span-full border-2 border-dashed">
                  <CardContent className="pt-6 text-center py-12">
                    <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No active medications. Add one to start tracking.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {pastDrugs.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Past Medications</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pastDrugs.map((drug) => (
                  <Card key={drug.id} className="border-2 opacity-60">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{drug.drug_name}</CardTitle>
                          <CardDescription>
                            {drug.dosage} • {drug.frequency}
                          </CardDescription>
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(drug.id)}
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
