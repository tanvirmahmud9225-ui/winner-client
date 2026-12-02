"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, Send, Users } from "lucide-react";
import { sendAbsentSms } from "@/lib/action/sendAbsentSms";

const selectClass =
    "w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const AbsentList = ({
    students = [],
    batches = [],
    classes = [],
    date,
    batchName = "",
    className = "",
}) => {
    const router = useRouter();
    const pathName = usePathname();

    const [sending, setSending] = useState(false);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text }
    const [failedList, setFailedList] = useState([]);

    const sentCount = students.filter((s) => s.smsSent).length;
    const pendingCount = students.filter((s) => !s.smsSent && s.phone).length;
    const noPhoneCount = students.filter((s) => !s.smsSent && !s.phone).length;
    const hasFilter = Boolean(batchName || className);

    // URL-এ date / batchName / className রেখে পেজ নতুন করে আনা
    const updateFilters = (changes) => {
        const next = { date, batchName, className, ...changes };
        const params = new URLSearchParams();

        Object.entries(next).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        setMessage(null);
        setFailedList([]);
        router.push(`${pathName}?${params.toString()}`);
    };

    // তারিখ বদলালে batch/class রিসেট (অপশন প্রতিদিন আলাদা)
    const handleDateChange = (value) => {
        if (!value) return;
        updateFilters({ date: value, batchName: "", className: "" });
    };

    const handleSend = async () => {
        const target = [batchName && `Batch: ${batchName}`, className && `Class: ${className}`]
            .filter(Boolean)
            .join(", ");

        const ask = `${pendingCount} জন অভিভাবককে SMS পাঠানো হবে${target ? ` (${target})` : ""}। নিশ্চিত?`;

        if (!window.confirm(ask)) return;

        try {
            setSending(true);
            setMessage(null);
            setFailedList([]);

            const data = await sendAbsentSms({ date, batchName, className });

            if (!data?.success) {
                throw new Error(data?.message || "SMS পাঠানো যায়নি");
            }

            let text = `${data.sent} জন অভিভাবককে SMS পাঠানো হয়েছে।`;
            if (data.failed > 0) text += ` ${data.failed} জনের SMS ব্যর্থ হয়েছে।`;
            if (data.noPhone > 0) text += ` ${data.noPhone} জনের বৈধ ফোন নম্বর নেই।`;

            setMessage({ type: data.failed > 0 ? "error" : "success", text });
            setFailedList(data.failedList || []);

            // তালিকার "Sent" চিহ্ন হালনাগাদ করার জন্য
            router.refresh();
        } catch (error) {
            console.error(error);
            setMessage({ type: "error", text: error.message || "Something went wrong." });
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-7xl space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Absent Students</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        অনুপস্থিত শিক্ষার্থীদের অভিভাবকদের একসাথে SMS পাঠান।
                    </p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Users size={18} className="text-red-500" />
                    {hasFilter ? "Filtered Absent" : "Total Absent"}: {students.length}
                </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
                {/* Date */}
                <div className="flex min-w-0 items-center gap-2">
                    <CalendarDays size={19} className="shrink-0 text-emerald-600" />
                    <input
                        key={date}
                        type="date"
                        defaultValue={date}
                        onChange={(e) => handleDateChange(e.target.value)}
                        aria-label="Attendance date"
                        className="w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                    />
                </div>

                {/* Batch */}
                <div className="relative w-full">
                    <select
                        key={`batch-${batchName}`}
                        defaultValue={batchName}
                        onChange={(e) => updateFilters({ batchName: e.target.value })}
                        aria-label="Filter by batch"
                        className={selectClass}
                    >
                        <option value="">All batches</option>
                        {batches.map((b) => (
                            <option key={b} value={b}>
                                {b}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                {/* Class */}
                <div className="relative w-full">
                    <select
                        key={`class-${className}`}
                        defaultValue={className}
                        onChange={(e) => updateFilters({ className: e.target.value })}
                        aria-label="Filter by class"
                        className={selectClass}
                    >
                        <option value="">All classes</option>
                        {classes.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                {/* Send + Clear */}
                <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row lg:col-span-3">
                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={pendingCount === 0 || sending}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send size={18} />
                        {sending ? "Sending..." : `Send SMS to all (${pendingCount})`}
                    </button>

                    {hasFilter && (
                        <button
                            type="button"
                            onClick={() => updateFilters({ batchName: "", className: "" })}
                            className="w-full rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-auto sm:whitespace-nowrap"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {/* Message */}
            {message && (
                <p
                    role="status"
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${message.type === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                        }`}
                >
                    {message.text}
                </p>
            )}

            {failedList.length > 0 && (
                <ul className="space-y-1 rounded-lg bg-red-50 px-4 py-3 text-xs text-red-600">
                    {failedList.map((item) => (
                        <li key={item.studentId}>
                            {item.fullName} ({item.studentId}): {item.reason}
                        </li>
                    ))}
                </ul>
            )}

            {/* Table */}
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4 text-xs font-semibold">
                    <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-700">
                        Pending {pendingCount}
                    </span>
                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-700">
                        Sent {sentCount}
                    </span>
                    <span className="rounded-lg bg-red-50 px-3 py-1.5 text-red-700">
                        No number {noPhoneCount}
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                                <th className="px-3 py-4">#</th>
                                <th className="px-3 py-4">Student Name</th>
                                <th className="px-3 py-4">Student ID</th>
                                <th className="px-3 py-4">Class</th>
                                <th className="px-3 py-4">Phone</th>
                                <th className="px-3 py-4">SMS</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {students.map((student, index) => (
                                <tr key={student._id} className="transition hover:bg-emerald-50/40">
                                    <td className="px-3 py-4 text-sm text-slate-500">{index + 1}</td>

                                    <td className="px-3 py-4">
                                        <p className="text-sm font-semibold text-slate-900">{student.fullName}</p>
                                        <p className="text-xs text-slate-400">{student.batchName}</p>
                                    </td>

                                    <td className="px-3 py-4">
                                        <span className="inline-block rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                                            {student.studentId}
                                        </span>
                                    </td>

                                    <td className="px-3 py-4 text-sm text-slate-600">{student.className}</td>

                                    <td className="px-3 py-4 text-sm text-slate-600">
                                        {student.phone || "N/A"}
                                    </td>

                                    <td className="px-3 py-4">
                                        {student.smsSent ? (
                                            <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                                                Sent
                                            </span>
                                        ) : student.phone ? (
                                            <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                                                Pending
                                            </span>
                                        ) : (
                                            <span className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700">
                                                No number
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {students.length === 0 && (
                    <div className="px-4 py-12 text-center">
                        <Users size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                            {hasFilter
                                ? "এই ফিল্টারে কেউ অনুপস্থিত নেই।"
                                : "এই তারিখে কেউ অনুপস্থিত নেই।"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AbsentList;