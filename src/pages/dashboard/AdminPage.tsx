import { useIsAdmin, useAdminStats, useAdminUsers, useAdminChatbots } from "@/hooks/useAdmin";
import { Shield, Users, Bot, MessageSquare, Zap, AlertTriangle, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Navigate } from "react-router-dom";

const AdminPage = () => {
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: stats } = useAdminStats();
  const { data: users = [] } = useAdminUsers();
  const { data: chatbots = [] } = useAdminChatbots();

  if (adminLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "text-blue-500" },
    { label: "Total Chatbots", value: stats?.totalChatbots || 0, icon: Bot, color: "text-purple-500" },
    { label: "Live Chatbots", value: stats?.liveChatbots || 0, icon: Zap, color: "text-green-500" },
    { label: "Total Conversations", value: stats?.totalConversations || 0, icon: MessageSquare, color: "text-orange-500" },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
          <Shield className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Platform-wide monitoring and management</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold">{stat.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Users Table */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Users className="h-4 w-4" /> Registered Users
          </h3>
          {users.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No users yet</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {users.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div>
                    <p className="text-sm font-medium">{u.display_name || "Unnamed"}</p>
                    <p className="text-xs text-muted-foreground">{u.business_name || "No business"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{u.industry || "—"}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chatbots Table */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Bot className="h-4 w-4" /> All Chatbots
          </h3>
          {chatbots.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No chatbots created yet</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {chatbots.map((bot) => (
                <div key={bot.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: bot.brand_color || "#6366f1" }}
                    >
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{bot.name}</p>
                      <p className="text-xs text-muted-foreground">{bot.tone || "friendly"} tone</p>
                    </div>
                  </div>
                  <Badge variant={bot.is_live ? "default" : "secondary"}>
                    {bot.is_live ? "Live" : "Offline"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security Notice */}
      <div className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-medium">Admin Access Notice</p>
          <p className="text-xs text-muted-foreground mt-1">
            This panel is restricted to users with the admin role. All admin actions are logged and auditable.
            Data shown here is read via server-side RLS policies tied to your admin role.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
