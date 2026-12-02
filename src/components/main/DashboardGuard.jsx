"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { canAccessRoute, getDefaultRouteForRole } from "@/lib/permissions";

export default function DashboardGuard({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        লোড হচ্ছে...
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  const role = session.user.role || "student";
  const allowed = canAccessRoute(role, pathname);

  if (!allowed) {
    const fallbackRoute = getDefaultRouteForRole(role);
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Access Restricted (অনুমতি নেই)
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            আপনার বর্তমান রোল (<strong className="capitalize">{role}</strong>) দিয়ে এই পেজটি দেখার অনুমতি নেই।
          </p>
          <Link
            href={fallbackRoute}
            className="mt-6 inline-block rounded-xl bg-[#0F2A24] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#16403a] transition"
          >
            আপনার ড্যাশবোর্ডে ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
