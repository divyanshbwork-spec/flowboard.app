import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center mx-auto mb-4">
          <Zap className="w-6 h-6 text-brand-500" />
        </div>
        <h1 className="text-6xl font-bold text-gray-100 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Page not found</h2>
        <p className="text-gray-500 text-sm mb-6">
          The page you're looking for doesn't exist or you don't have access.
        </p>
        <Link href="/dashboard">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white">
            Back to dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
