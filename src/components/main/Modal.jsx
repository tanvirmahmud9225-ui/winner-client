"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

// সব popup-এর জন্য একই কাঠামো: Esc বা বাইরে ক্লিক করলে বন্ধ হয়
// মোবাইলে নিচ থেকে ওঠা sheet, বড় স্ক্রিনে মাঝখানে বক্স
const Modal = ({ title, onClose, children, size = "max-w-3xl" }) => {
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return (
        <div
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px] sm:items-center sm:p-4"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${size}`}
            >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
                    <h2 className="min-w-0 truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Modal;