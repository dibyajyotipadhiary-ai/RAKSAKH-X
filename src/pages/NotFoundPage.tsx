import { Link } from "react-router-dom";
import { Home, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center gap-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl gradient-saffron shadow-xl shadow-primary/20">
        <Zap className="h-10 w-10 text-white" />
      </div>

      <div className="space-y-2">
        <h1 className="text-7xl font-black text-gradient-saffron">404</h1>
        <h2 className="text-2xl font-semibold text-foreground">Page Not Found</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          The page you are looking for does not exist or has been moved. Please
          check the URL or navigate back to the dashboard.
        </p>
      </div>

      <Button asChild size="lg">
        <Link to="/dashboard">
          <Home className="h-4 w-4" />
          Go to Dashboard
        </Link>
      </Button>
    </div>
  );
}
