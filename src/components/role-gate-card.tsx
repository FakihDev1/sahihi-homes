import Link from "next/link";
import { Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RoleGateCard({
  title,
  message,
  nextPath,
  isSignedIn,
}: {
  title: string;
  message: string;
  nextPath: string;
  isSignedIn: boolean;
}) {
  return (
    <div className="mx-auto max-w-xl my-12 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs space-y-4">
      <div className="size-12 rounded-2xl bg-[#0F294E]/10 text-[#0F294E] flex items-center justify-center mx-auto">
        {isSignedIn ? (
          <ShieldAlert className="size-6 text-[#B68B36]" />
        ) : (
          <Lock className="size-6" />
        )}
      </div>
      <h1 className="text-xl font-bold text-[#0F294E]">{title}</h1>
      <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
      <div className="pt-2 flex items-center justify-center gap-3">
        <Button
          className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
          render={<Link href={`/login?next=${encodeURIComponent(nextPath)}`} />}
        >
          {isSignedIn ? "Switch Account / Role" : "Sign In to Continue"}
        </Button>
        <Button variant="outline" render={<Link href="/" />}>
          Back to Marketplace
        </Button>
      </div>
    </div>
  );
}
