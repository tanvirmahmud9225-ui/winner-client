"use client";

import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Printer, Search, Users, X } from "lucide-react";

const STATUS_STYLE = {
    present: { text: "P", className: "text-emerald-600" },
    absent: { text: "A", className: "font-bold text-red-600" },
    leave: { text: "L", className: "font-semibold text-amber-600" },
};

const LIMIT_OPTIONS = [10, 25, 50, 100];

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const selectClass = `${inputClass} cursor-pointer appearance-none pr-10`;

const HistoryTable = ({
    rows = [],
    month,
    daysInMonth = 30,
    total = 0,
    page = 1,
    limit = 25,
    totalPages = 1,
    batches = [],
    classes = [],
    filters = {},
}) => {
    const router = useRouter();
    const pathName = usePathname();

    const { name = "", studentId = "", className = "", batchName = "" } = filters;
    const hasFilter = Boolean(name || studentId || className || batchName);

    const [year, monthNumber] = month.split("-").map(Number);
    const monthLabel = new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    // Print পেজের ঠিকানা: বর্তমান ফিল্টার অনুযায়ী সব পেজের student ছাপা হবে
    const printParams = new URLSearchParams();
    [["month", month], ["name", name], ["studentId", studentId], ["className", className], ["batchName", batchName]].forEach(
        ([key, value]) => {
            if (value) printParams.set(key, value);
        }
    );
    const printUrl = `${pathName}/print?${printParams.toString()}`;

    // ফর্ম জমা (Enter / Search বাটন / dropdown বদল) → URL আপডেট, backend নতুন data দেবে
    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const params = new URLSearchParams();

        ["month", "name", "studentId", "className", "batchName", "limit"].forEach((key) => {
            const value = String(formData.get(key) || "").trim();
            if (value) params.set(key, value);
        });

        router.push(`${pathName}?${params.toString()}`);
    };

    // dropdown বা মাস বদলালে সাথে সাথে ফর্ম জমা
    const submitOnChange = (e) => e.currentTarget.form?.requestSubmit();

    const goToPage = (nextPage) => {
        const params = new URLSearchParams();
        const current = { month, name, studentId, className, batchName, limit: String(limit) };

        Object.entries(current).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        params.set("page", String(nextPage));
        router.push(`${pathName}?${params.toString()}`);
    };

    const clearFilters = () => {
        router.push(`${pathName}?month=${month}`);
    };

    const startNumber = (page - 1) * limit;

    return (
        <div className="mx-auto w-fullw space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Attendance History</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        মাসভিত্তিক উপস্থিতির ইতিহাস: {monthLabel}
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users size={18} className="shrink-0 text-emerald-600" />
                        Students: {total}
                    </div>

                    {total > 0 ? (
                        <a
                            href={printUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="বর্তমান ফিল্টার অনুযায়ী সব শিক্ষার্থীর রিপোর্ট ছাপুন"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:w-auto"
                        >
                            <Printer size={18} />
                            Print
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white opacity-50 sm:w-auto"
                        >
                            <Printer size={18} />
                            Print
                        </button>
                    )}
                </div>
            </div>

            {/* Filters (সব ফিল্টার backend-এ হয়) */}
            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 sm:p-4 lg:grid-cols-6"
            >
                {/* Month */}
                <div className="flex min-w-0 items-center gap-2 lg:col-span-2">
                    <CalendarDays size={19} className="shrink-0 text-emerald-600" />
                    <input
                        key={`month-${month}`}
                        type="month"
                        name="month"
                        defaultValue={month}
                        required
                        onChange={submitOnChange}
                        aria-label="Month"
                        className={inputClass}
                    />
                </div>

                {/* Name */}
                <input
                    key={`name-${name}`}
                    type="text"
                    name="name"
                    defaultValue={name}
                    placeholder="Name"
                    aria-label="Search by name"
                    className={`${inputClass} lg:col-span-2`}
                />

                {/* Student ID */}
                <input
                    key={`id-${studentId}`}
                    type="text"
                    name="studentId"
                    defaultValue={studentId}
                    placeholder="Student ID"
                    aria-label="Search by student ID"
                    className={`${inputClass} lg:col-span-2`}
                />

                {/* Class */}
                <div className="relative w-full lg:col-span-2">
                    <select
                        key={`class-${className}`}
                        name="className"
                        defaultValue={className}
                        onChange={submitOnChange}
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

                {/* Batch */}
                <div className="relative w-full lg:col-span-2">
                    <select
                        key={`batch-${batchName}`}
                        name="batchName"
                        defaultValue={batchName}
                        onChange={submitOnChange}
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

                {/* Records per page */}
                <div className="relative w-full lg:col-span-2">
                    <select
                        key={`limit-${limit}`}
                        name="limit"
                        defaultValue={String(limit)}
                        onChange={submitOnChange}
                        aria-label="Records per page"
                        className={selectClass}
                    >
                        {LIMIT_OPTIONS.map((n) => (
                            <option key={n} value={n}>
                                {n} per page
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>

                {/* Buttons */}
                <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
                    <button
                        type="submit"
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                    >
                        <Search size={18} />
                        Search
                    </button>

                    {hasFilter && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            <X size={18} />
                            Clear
                        </button>
                    )}
                </div>
            </form>

            {/* Table container */}
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                {/* Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 p-4 text-xs text-slate-600">
                    <span>
                        <b className="text-emerald-600">P</b> = Present
                    </span>
                    <span>
                        <b className="text-red-600">A</b> = Absent
                    </span>
                    <span>
                        <b className="text-amber-600">L</b> = Leave
                    </span>
                    <span>
                        <b className="text-slate-400">-</b> = No record
                    </span>
                    <span className="sm:ml-auto">
                        Total = <b className="text-emerald-600">Present</b> /{" "}
                        <b className="text-red-600">Absent</b> / <b className="text-amber-600">Leave</b>
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-separate border-spacing-0 text-left text-sm">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                                <th className="sticky left-0 z-20 w-12 min-w-12 border-b border-slate-200 bg-slate-50 px-3 py-3">
                                    #
                                </th>
                                <th className="sticky left-12 z-20 min-w-[210px] border-b border-r border-slate-200 bg-slate-50 px-3 py-3">
                                    Name
                                </th>
                                <th className="border-b border-slate-200 px-3 py-3">Class</th>
                                {days.map((day) => (
                                    <th
                                        key={day}
                                        className="min-w-9 border-b border-slate-200 px-1 py-3 text-center"
                                    >
                                        {day}
                                    </th>
                                ))}
                                <th className="border-b border-l border-slate-200 px-3 py-3 text-center">
                                    Total
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map((row, index) => (
                                <tr key={row.studentId} className="group">
                                    <td className="sticky left-0 z-10 w-12 min-w-12 border-b border-slate-100 bg-white px-3 py-3 text-slate-500 group-hover:bg-emerald-50">
                                        {startNumber + index + 1}
                                    </td>

                                    <td className="sticky left-12 z-10 min-w-[210px] border-b border-r border-slate-100 bg-white px-3 py-3 group-hover:bg-emerald-50">
                                        <p className="font-semibold text-slate-900">{row.fullName}</p>
                                        <p className="text-xs text-slate-400">
                                            {row.studentId}
                                            {row.batchName ? ` · ${row.batchName}` : ""}
                                        </p>
                                    </td>

                                    <td className="whitespace-nowrap border-b border-slate-100 px-3 py-3 text-slate-600 group-hover:bg-emerald-50">
                                        {row.className}
                                    </td>

                                    {days.map((day) => {
                                        const style = STATUS_STYLE[row.days[day]];

                                        return (
                                            <td
                                                key={day}
                                                className="border-b border-slate-100 px-1 py-3 text-center text-xs group-hover:bg-emerald-50"
                                            >
                                                {style ? (
                                                    <span className={style.className}>{style.text}</span>
                                                ) : (
                                                    <span className="text-slate-300">-</span>
                                                )}
                                            </td>
                                        );
                                    })}

                                    <td className="whitespace-nowrap border-b border-l border-slate-100 px-3 py-3 text-center text-xs font-semibold group-hover:bg-emerald-50">
                                        <span className="text-emerald-600">{row.present}</span>
                                        <span className="text-slate-300"> / </span>
                                        <span className="text-red-600">{row.absent}</span>
                                        <span className="text-slate-300"> / </span>
                                        <span className="text-amber-600">{row.leave}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Empty state */}
                {rows.length === 0 && (
                    <div className="px-4 py-12 text-center">
                        <Users size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                            {hasFilter
                                ? "এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।"
                                : "এই মাসে কোনো attendance নেওয়া হয়নি।"}
                        </p>
                    </div>
                )}

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <p className="text-center text-xs text-slate-500 sm:text-sm">
                        {total === 0
                            ? "No students"
                            : `Showing ${startNumber + 1}-${startNumber + rows.length} of ${total} students`}
                    </p>

                    <div className="flex items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => goToPage(page - 1)}
                            disabled={page <= 1}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ChevronLeft size={16} />
                            Prev
                        </button>

                        <span className="px-2 text-sm text-slate-600">
                            Page {page} of {totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() => goToPage(page + 1)}
                            disabled={page >= totalPages}
                            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HistoryTable;