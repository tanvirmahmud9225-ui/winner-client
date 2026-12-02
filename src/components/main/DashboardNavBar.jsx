"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import MobileSidebar from "./MobileSidebar";
import SidebarContent from "./SidebarContent";
import { authClient } from "@/lib/auth-client";

const DashboardNavBar = () => {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/signin");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
        {/* Mobile: Menu button + Logo */}
        <div className="flex items-center gap-2 lg:hidden">
          <MobileSidebar>
            <SidebarContent />
          </MobileSidebar>

          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/winner-emblem.jpg"
              alt="Logo"
              width={40}
              height={40}
              className="h-9 w-9 rounded-lg object-cover"
            />
          </Link>
        </div>

        <div className="hidden lg:block">
          <h1 className="text-xl font-bold tracking-tight">
            {user ? `Welcome, ${user.name}` : "Welcome back"}
          </h1>
          <p className="text-sm text-slate-500">
            {user?.role ? `Role: ${user.role.toUpperCase()}` : "Winner Learning Point"}
          </p>
        </div>

        <div>
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="flex items-center gap-2">
                <Avatar size="lg">
                  <AvatarImage src={user?.image || ""} alt={user?.name || "User"} />
                  <AvatarFallback>{user?.name?.[0]?.toUpperCase() || "U"}</AvatarFallback>
                </Avatar>
              </Link>
              <Button
                type="button"
                variant="outline"
                onClick={handleSignOut}
                className="font-semibold gap-1.5"
              >
                <LogOut className="size-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              <Button
                variant="outline"
                className="font-semibold"
                nativeButton={false}
                render={<Link href="/signin" />}
              >
                Sign in
              </Button>
              <Button
                className="bg-[#0F2A24] font-semibold text-white hover:bg-[#16403a]"
                nativeButton={false}
                render={<Link href="/signup" />}
              >
                Sign up
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DashboardNavBar;
