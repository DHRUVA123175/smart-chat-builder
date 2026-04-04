import { BarChart3 } from "lucide-react";

const AnalyticsPage = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
        <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
          <BarChart3 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No data yet</h3>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Analytics will appear here once your chatbots start receiving conversations. Create and deploy a chatbot to get started.
        </p>
      </div>
    </div>
  );
};

export default AnalyticsPage;
