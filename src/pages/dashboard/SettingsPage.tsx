import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SettingsPage = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="rounded-xl border bg-card p-6 shadow-sm max-w-2xl space-y-6">
        <div>
          <h3 className="font-semibold mb-4">Profile</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input defaultValue="Jane Smith" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input defaultValue="jane@acme.com" />
            </div>
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input defaultValue="Acme Inc." />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <Button variant="hero" size="sm">Save Changes</Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
