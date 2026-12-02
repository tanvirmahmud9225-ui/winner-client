'use client'

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    House,
    Briefcase,
    CalendarCheck,
    Landmark,
    UserX,
    Users,
    UserRoundCheck,
    ClipboardList,
    User,
    ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { canAccessRoute } from "@/lib/permissions";

const links = [
    { name: "Home", path: "/", icon: House, public: true },
    { name: "My Profile", path: "/profile", icon: User },
    { name: "Add Student", path: "/addStudent", icon: UserRoundCheck },
    { name: "All Student", path: "/allStudent", icon: Users },
    { name: "Attendance", path: "/present", icon: CalendarCheck },
    { name: "Attendance History", path: "/attendenceHistory", icon: Landmark },
    { name: "Absent", path: "/absent", icon: UserX },
    { name: "Exam", path: "/exam", icon: ClipboardList },
    { name: "User Roles", path: "/users", icon: ShieldCheck },
    { name: "Services", path: "/service", icon: Briefcase },
];

const DashboardNav = ({ variant = "sidebar" }) => {
    const pathName = usePathname();
    const { data: session } = authClient.useSession();
    const role = session?.user?.role || "student";

    const visibleLinks = links.filter(
        (link) => link.public || canAccessRoute(role, link.path)
    );

    const isActive = (path) =>
        path === "/" ? pathName === "/" : pathName.startsWith(path);

    // Mobile / tablet: horizontal scrollable tabs
    if (variant === "mobile") {
        return (
            <nav className="flex gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
                {visibleLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActive(link.path);
                    return (
                        <Link
                            key={link.path}
                            href={link.path}
                            aria-current={active ? "page" : undefined}
                            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${active
                                ? "bg-[#0F2A24] text-white"
                                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                                }`}
                        >
                            <Icon className="size-4" />
                            {link.name}
                        </Link>
                    );
                })}
            </nav>
        );
    }

    // Desktop: vertical sidebar
    return (
        <nav className="flex flex-col gap-1.5">
            {visibleLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                    <Link
                        key={link.path}
                        href={link.path}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 ${active
                            ? "bg-emerald-400 text-[#0F2A24]"
                            : "text-emerald-100/75 hover:bg-white/10 hover:text-white"
                            }`}
                    >
                        <Icon className="size-5" />
                        {link.name}
                    </Link>
                );
            })}
        </nav>
    );
};

export default DashboardNav;
