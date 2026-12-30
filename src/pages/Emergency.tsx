import { useState, useEffect } from "react";
import { Navigation } from "@/components/Navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Phone, Plus, Trash2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type EmergencyContact = {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  is_primary: boolean;
};

export default function Emergency() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newContact, setNewContact] = useState({
    name: "",
    phone: "",
    relationship: "",
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data, error } = await supabase
      .from("emergency_contacts")
      .select("*")
      .eq("user_id", user.id)
      .order("is_primary", { ascending: false });

    if (error) {
      toast.error("Failed to load contacts");
    } else {
      setContacts(data || []);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { error } = await supabase.from("emergency_contacts").insert({
      user_id: user.id,
      ...newContact,
    });

    if (error) {
      toast.error("Failed to add contact");
    } else {
      toast.success("Contact added successfully");
      setNewContact({ name: "", phone: "", relationship: "" });
      setIsAdding(false);
      loadContacts();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("emergency_contacts")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete contact");
    } else {
      toast.success("Contact deleted");
      loadContacts();
    }
  };

  const defaultEmergencyNumbers = [
    { name: "Ambulance", phone: "911", description: "Medical Emergency" },
    { name: "Police", phone: "911", description: "Law Enforcement" },
    { name: "Fire Department", phone: "911", description: "Fire Emergency" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8 animate-fade-in">
          {/* Emergency Alert Banner */}
          <Card className="border-2 border-destructive bg-destructive/5">
            <CardHeader>
              <div className="flex items-center gap-3">
                <AlertCircle className="h-8 w-8 text-destructive animate-pulse" />
                <div>
                  <CardTitle className="text-destructive">Emergency Contacts</CardTitle>
                  <CardDescription>
                    Quick access to important contacts in case of emergency
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Default Emergency Numbers */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Default Emergency Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {defaultEmergencyNumbers.map((service, index) => (
                <Card key={index} className="border-2 hover:border-destructive transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-full bg-destructive/10">
                        <Phone className="h-6 w-6 text-destructive" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{service.name}</h3>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                        <a
                          href={`tel:${service.phone}`}
                          className="text-2xl font-bold text-destructive mt-2 block"
                        >
                          {service.phone}
                        </a>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Personal Emergency Contacts */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Personal Contacts</h2>
              <Button onClick={() => setIsAdding(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Contact
              </Button>
            </div>

            {isAdding && (
              <Card className="mb-6 border-2 border-primary">
                <CardHeader>
                  <CardTitle>Add Emergency Contact</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAdd} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={newContact.name}
                        onChange={(e) =>
                          setNewContact({ ...newContact, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={newContact.phone}
                        onChange={(e) =>
                          setNewContact({ ...newContact, phone: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="relationship">Relationship</Label>
                      <Input
                        id="relationship"
                        value={newContact.relationship}
                        onChange={(e) =>
                          setNewContact({ ...newContact, relationship: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit">Save Contact</Button>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contacts.map((contact) => (
                <Card key={contact.id} className="border-2">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-full bg-primary/10">
                          <Phone className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{contact.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {contact.relationship}
                          </p>
                          <a
                            href={`tel:${contact.phone}`}
                            className="text-lg font-semibold text-primary mt-1 block"
                          >
                            {contact.phone}
                          </a>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(contact.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {contacts.length === 0 && !isAdding && (
                <Card className="col-span-full border-2 border-dashed">
                  <CardContent className="pt-6 text-center py-12">
                    <Phone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      No personal emergency contacts added yet
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
