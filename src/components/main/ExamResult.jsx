"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, ClipboardList, Download, Printer, Search, Users, X } from "lucide-react";
import { RESULT_STYLE, examTypeOf, formatExamDate, formatMarks } from "@/lib/examConfig";

// Excel ডাউনলোডের জন্য backend ঠিকানা (.env.local-এ NEXT_PUBLIC_API_URL দিলে সেটা ব্যবহার হবে)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const FILTER_OPTIONS = [
    { value: "", label: "সব ফলাফল" },
    { value: "pass", label: "Pass" },
    { value: "fail", label: "Fail" },
    { value: "absent", label: "Absent" },
    { value: "pending", label: "Pending (খাতা বাকি)" },
];

const GRADE_STYLE = {
    "A+": "text-emerald-700",
    A: "text-emerald-600",
    "A-": "text-teal-600",
    B: "text-sky-600",
    C: "text-amber-600",
    D: "text-orange-600",
    F: "text-red-600",
};

const ResultBadge = ({ result }) => {
    const style = RESULT_STYLE[result] || RESULT_STYLE.pending;

    return (
        <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${style.className}`}>
            {style.label}
        </span>
    );
};

const ExamResult = ({ exam, rows = [], stats = {} }) => {
    const typeInfo = examTypeOf(exam.examType);

    const [search, setSearch] = useState("");
    const [resultFilter, setResultFilter] = useState("");

    // Real-time search + filter: লিখলেই সাথে সাথে তালিকা বদলায়
    // (মেধাক্রম আগেই backend-এ ঠিক হয়েছে, তাই ফিল্টারে position বদলায় না)
    const visible = useMemo(() => {
        const query = search.trim().toLowerCase();

        return rows.filter((row) => {
            if (resultFilter && row.result !== resultFilter) return false;
            if (!query) return true;

            return (
                row.fullName?.toLowerCase().includes(query) ||
                row.studentId?.toLowerCase().includes(query) ||
                String(row.schoolRoll || "").toLowerCase().includes(query)
            );
        });
    }, [rows, search, resultFilter]);

    // Excel-এও এই মুহূর্তের ফিল্টার যায়
    const exportParams = new URLSearchParams();
    if (search.trim()) exportParams.set("search", search.trim());
    if (resultFilter) exportParams.set("result", resultFilter);
    const exportQuery = exportParams.toString();
    const exportUrl = `${API_URL}/api/exams/${exam._id}/result/export${exportQuery ? `?${exportQuery}` : ""}`;

    const hasFilter = Boolean(search || resultFilter);

    return (
        <div className="mx-auto w-full max-w-6xl space-y-5">
            {/* কাগজে শুধু ফলাফল ছাপার জন্য: sidebar/header লুকানো */}
            <style>{`
                @page { size: A4; margin: 10mm; }
                @media print {
                    aside, header { display: none !important; }
                    .min-h-screen { display: block !important; min-height: 0 !important; background: #fff !important; }
                    main { padding: 0 !important; }
                    .print-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    tr { break-inside: avoid; }
                }
            `}</style>

            {/* Header */}
            <div className="space-y-3">
                <Link
                    href="/exam"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800 print:hidden"
                >
                    <ArrowLeft size={16} />
                    সব Exam
                </Link>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{exam.title} — ফলাফল</h1>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className={`print-exact rounded-md px-2 py-1 font-medium ${typeInfo.badge}`}>
                                {typeInfo.label}
                            </span>
                            {exam.subject && <span>{exam.subject}</span>}
                            {exam.chapter && <span>· {exam.chapter}</span>}
                            <span>· {exam.className}</span>
                            <span>· {exam.batchName || "All batches"}</span>
                            <span>· {formatExamDate(exam.examDate)}</span>
                            <span>
                                · Total {formatMarks(exam.totalMarks)} (Pass {formatMarks(exam.passMarks)})
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                        <Link
                            href={`/exam/${exam._id}/marks`}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            <ClipboardList size={17} />
                            খাতা ইনপুট
                        </Link>
                        <a
                            href={exportUrl}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            <Download size={17} />
                            Excel
                        </a>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a]"
                        >
                            <Printer size={17} />
                            Print
                        </button>
                    </div>
                </div>
            </div>

            {/* Pending থাকলে সতর্কতা */}
            {stats.pending > 0 && (
                <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700 print:hidden">
                    {stats.pending} জনের খাতা এখনও ইনপুট হয়নি। ইনপুট শেষ হলে ফলাফল পূর্ণ হবে।
                </p>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    ["মোট Student", stats.totalStudents, "text-slate-900"],
                    ["পরীক্ষা দিয়েছে", stats.appeared, "text-slate-900"],
                    ["Pass", `${stats.passed} (${stats.passRate}%)`, "text-emerald-700"],
                    ["Fail", stats.failed, "text-red-600"],
                    ["সর্বোচ্চ", formatMarks(stats.highest), "text-slate-900"],
                    ["গড়", formatMarks(stats.average), "text-slate-900"],
                    ["সর্বনিম্ন", formatMarks(stats.lowest), "text-slate-900"],
                    ["অনুপস্থিত", stats.absent, "text-amber-600"],
                ].map(([label, value, color]) => (
                    <div key={label} className="print-exact rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-4">
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className={`mt-1 text-xl font-bold ${color}`}>{value}</p>
                    </div>
                ))}
            </div>

            {/* Grade distribution */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-slate-500">গ্রেড:</span>
                {Object.entries(stats.gradeCounts || {}).map(([grade, count]) => (
                    <span key={grade} className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-slate-200">
                        <span className={GRADE_STYLE[grade]}>{grade}</span>
                        <span className="ml-1.5 text-slate-500">{count}</span>
                    </span>
                ))}
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-3 sm:p-4 print:hidden">
                <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100 sm:col-span-2">
                    <Search size={18} className="shrink-0 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name, ID or roll..."
                        aria-label="Search result"
                        className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                            className="shrink-0 text-slate-400 hover:text-slate-700"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <div className="relative w-full">
                    <select
                        value={resultFilter}
                        onChange={(e) => setResultFilter(e.target.value)}
                        aria-label="Filter by result"
                        className="w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                    >
                        {FILTER_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        size={18}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                </div>
            </div>

            {/* Result table */}
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 print:rounded-none print:ring-0">
                <div className="flex items-center justify-between border-b border-slate-200 p-4">
                    <h2 className="font-semibold text-slate-900">মেধাতালিকা</h2>
                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 print:hidden">
                        {hasFilter ? `${visible.length} / ${rows.length}` : rows.length} Students
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                                <th className="px-3 py-4">Position</th>
                                <th className="px-3 py-4">Student</th>
                                <th className="px-3 py-4">Class / Batch</th>
                                <th className="px-3 py-4 text-right">Marks</th>
                                <th className="px-3 py-4 text-right">%</th>
                                <th className="px-3 py-4 text-center">Grade</th>
                                <th className="px-3 py-4">Result</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {visible.map((row) => (
                                <tr key={row.studentId} className="transition hover:bg-emerald-50/40">
                                    <td className="px-3 py-3.5 text-sm font-bold text-slate-700">
                                        {row.position ?? "-"}
                                    </td>

                                    <td className="px-3 py-3.5">
                                        <p className="text-sm font-semibold text-slate-900">{row.fullName}</p>
                                        <p className="text-xs text-slate-400">
                                            {row.studentId}
                                            {row.schoolRoll ? ` · Roll ${row.schoolRoll}` : ""}
                                        </p>
                                    </td>

                                    <td className="px-3 py-3.5 text-sm text-slate-600">
                                        {row.className}
                                        <span className="block text-xs text-slate-400">{row.batchName}</span>
                                    </td>

                                    <td className="px-3 py-3.5 text-right text-sm font-semibold text-slate-900">
                                        {row.result === "absent" || row.result === "pending"
                                            ? "-"
                                            : `${formatMarks(row.marks)} / ${formatMarks(exam.totalMarks)}`}
                                    </td>

                                    <td className="px-3 py-3.5 text-right text-sm text-slate-600">
                                        {row.percent === null ? "-" : `${row.percent}%`}
                                    </td>

                                    <td
                                        className={`px-3 py-3.5 text-center text-sm font-bold ${GRADE_STYLE[row.grade] || "text-slate-400"
                                            }`}
                                    >
                                        {row.grade || "-"}
                                    </td>

                                    <td className="px-3 py-3.5">
                                        <ResultBadge result={row.result} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {visible.length === 0 && (
                    <div className="px-4 py-12 text-center">
                        <Users size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                            {rows.length === 0
                                ? "এই class/batch-এ কোনো active student নেই।"
                                : "এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExamResult;
