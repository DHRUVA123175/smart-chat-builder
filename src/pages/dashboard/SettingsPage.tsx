import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { LogOut, User, Bell, Shield, Key } from "lucide-react";

const SettingsPage = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const [displayName, setDisplayName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [escalationNotifs, setEscalationNotifs] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  if (profile && !initialized) {
    setDisplayName(profile.display_name || "");
    setBusinessName(profile.business_name || "");
    setInitialized(true);
  }

  const handleSave = async () => {
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, business_name: businessName })
      .eq("user_id", user!.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Settings saved!");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setChangingPassword(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password updated!");
      setNewPassword("");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="max-w-2xl space-y-6">
        {/* Profile */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Profile</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user?.email || ""} disabled className="bg-secondary/50" />
            </div>
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Industry</Label>
              <Input value={profile?.industry || "—"} disabled className="bg-secondary/50" />
            </div>
          </div>
          <Button variant="hero" size="sm" onClick={handleSave} className="mt-4">Save Profile</Button>
        </div>

        {/* Notifications */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Notifications</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Email notifications</p>
                <p className="text-xs text-muted-foreground">Receive daily summaries of chatbot activity</p>
              </div>
              <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Escalation alerts</p>
                <p className="text-xs text-muted-foreground">Get notified when a conversation is escalated</p>
              </div>
              <Switch checked={escalationNotifs} onCheckedChange={setEscalationNotifs} />
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">Security</h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="flex gap-2">
                <Input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="max-w-xs"
                />
                <Button variant="outline" size="sm" onClick={handleChangePassword} disabled={changingPassword || !newPassword}>
                  {changingPassword ? "Updating..." : "Update"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* API & Embed */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Key className="h-5 w-5 text-muted-foreground" />
            <h3 className="font-semibold">API & Integration</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">User ID</Label>
              <Input value={user?.id || ""} disabled className="bg-secondary/50 font-mono text-xs mt-1" />
            </div>
            <p className="text-xs text-muted-foreground">
              Use your chatbot's Deploy tab to get embed codes for your website.
            </p>
          </div>
        </div>

        {/* Danger zone */}
        <div className="rounded-xl border border-destructive/20 bg-card p-6 shadow-sm">
          <h3 className="font-semibold text-destructive mb-4">Danger Zone</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Sign out</p>
              <p className="text-xs text-muted-foreground">You'll need to log in again to access your dashboard.</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-1" /> Sign Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
