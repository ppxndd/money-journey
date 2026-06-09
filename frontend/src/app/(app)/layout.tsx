import { AuthGuard } from "@/components/AuthGuard";
import { BottomNav } from "@/components/BottomNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="mx-auto min-h-screen w-full max-w-lg pb-24">
        {children}
      </div>
      <BottomNav />
    </AuthGuard>
  );
}
