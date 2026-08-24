import { Link } from "react-router-dom";
import { Home, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div
      className="rakshak-page3-container flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center p-4 text-center select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      <div className="liquid-glass rounded-3xl p-8 sm:p-12 border border-black/25 shadow-2xl max-w-lg w-full flex flex-col items-center gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-black text-[#E8C89A] border-2 border-black/40 shadow-xl">
          <Zap className="h-10 w-10 text-[#E8C89A]" />
        </div>

        <div className="space-y-2">
          <h1 className="text-7xl font-black text-black font-mono tracking-tight">404</h1>
          <h2 className="text-2xl font-black text-black font-serif">Page Not Found</h2>
          <p className="text-sm font-bold text-black/75">
            The page you are looking for does not exist or has been relocated within the Rakshak platform.
          </p>
        </div>

        <Button asChild size="lg" className="w-full bg-black text-[#E8C89A] hover:bg-black/90 font-black rounded-2xl shadow-lg border border-black/40">
          <Link to="/dashboard">
            <Home className="h-4 w-4 mr-2" />
            Return to Command Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
