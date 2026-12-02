"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";

const subscribe = () => () => { };

const MobileSidebar = ({ children }) => {
    const [open, setOpen] = useState(false);

    // Portal শুধু browser-এ render হবে (server-এ document নেই)
    const isClient = useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    );

    // Drawer খোলা থাকলে: Esc চাপলে বন্ধ, পেছনের page scroll বন্ধ
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [open]);

    // Drawer-এর ভেতরে কোনো লিংকে ক্লিক করলে বন্ধ হবে
    const handleDrawerClick = (e) => {
        if (e.target.closest("a")) setOpen(false);
    };

    return (
        <>
            {/* Menu button (শুধু mobile/tablet) */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
                aria-expanded={open}
                className="grid size-10 place-items-center rounded-lg text-slate-700 transition hover:bg-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 lg:hidden"
            >
                <Menu className="size-6" />
            </button>

            {isClient &&
                createPortal(
                    <>
                        {/* Overlay */}
                        <div
                            onClick={() => setOpen(false)}
                            aria-hidden="true"
                            className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"
                                }`}
                        />

                        {/* Drawer */}
                        <aside
                            inert={!open}
                            aria-hidden={!open}
                            className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85%] flex-col bg-[#0F2A24] px-5 py-6 text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${open ? "translate-x-0" : "-translate-x-full"
                                }`}
                        >
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close menu"
                                className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-emerald-100/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
                            >
                                <X className="size-5" />
                            </button>

                            <div
                                onClick={handleDrawerClick}
                                className="flex min-h-0 flex-1 flex-col overflow-y-auto"
                            >
                                {children}
                            </div>
                        </aside>
                    </>,
                    document.body
                )}
        </>
    );
};

export default MobileSidebar;