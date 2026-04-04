import { Bot, MessageSquare, TrendingUp, Users } from "lucide-react";

const stats = [
  { label: "Total Conversations", value: "1,284", change: "+12%", icon: MessageSquare },
  { label: "Active Chatbots", value: "3", change: "+1", icon: Bot },
  { label: "Resolution Rate", value: "87%", change: "+5%", icon: TrendingUp },
  { label: "Unique Users", value: "892", change: "+8%", icon: Users },
];

const DashboardHome = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
            <span className="text-xs text-primary font-medium">{stat.change} from last month</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Recent Activity</h3>
        <div className="text-sm text-muted-foreground text-center py-12">
          Activity feed will appear here once your chatbots start receiving conversations.
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
