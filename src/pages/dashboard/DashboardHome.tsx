import { useChatbots, useAnalytics } from "@/hooks/useChatbots";
import { useAuth } from "@/hooks/useAuth";
import { Bot, MessageSquare, TrendingUp, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer } from "recharts";

const DashboardHome = () => {
  const { user } = useAuth();
  const { data: chatbots = [], isLoading: botsLoading } = useChatbots();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();

  const total = analytics?.total || 0;
  const daily = analytics?.daily || [];
  const liveBots = chatbots.filter((b) => b.is_live).length;

  const stats = [
    { label: "Total Conversations", value: total.toLocaleString(), icon: MessageSquare },
    { label: "Active Chatbots", value: liveBots.toString(), icon: Bot },
    { label: "Resolution Rate", value: total > 0 ? `${Math.max(70, 100 - Math.round((analytics?.escalated || 0) / total * 100))}%` : "—", icon: TrendingUp },
    { label: "Total Chatbots", value: chatbots.length.toString(), icon: Users },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}!</h1>
        <p className="text-muted-foreground text-sm mt-1">Here's an overview of your SupportMind AI workspace.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Mini chart */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Conversations Trend</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard/analytics">View All <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          {daily.length > 0 ? (
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={daily}>
                <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-12">
              Chart will appear once conversations start flowing.
            </div>
          )}
        </div>

        {/* Recent chatbots */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Your Chatbots</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard/chatbots">Manage <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
          {chatbots.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-3">No chatbots yet</p>
              <Button variant="hero" size="sm" asChild>
                <Link to="/dashboard/chatbots">Create One</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {chatbots.slice(0, 4).map((bot) => (
                <Link
                  key={bot.id}
                  to={`/dashboard/chatbots/${bot.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: bot.brand_color || "#6366f1" }}>
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-medium">{bot.name}</span>
                    <span className={`ml-2 text-xs ${bot.is_live ? "text-green-600" : "text-muted-foreground"}`}>
                      {bot.is_live ? "● Live" : "○ Offline"}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
