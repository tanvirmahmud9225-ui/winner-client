"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronDown, Search, Trophy, UserRound, Users, X } from "lucide-react";
import { saveExamMarks } from "@/lib/action/examActions";
import { examTypeOf, formatExamDate, formatMarks } from "@/lib/examConfig";

const VIEW_OPTIONS = [
    { value: "all", label: "সবাই" },
    { value: "pending", label: "বাকি" },
    { value: "entered", label: "ইনপুট হয়েছে" },
    { value: "absent", label: "অনুপস্থিত" },
];

const Avatar = ({ student }) => (
    <div className="size-10 shrink-0 overflow-hidden rounded-full bg-gray-100">
        {student.profileImage ? (
            <img src={student.profileImage} alt={student.fullName || "Student"} className="h-full w-full object-cover" />
        ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
                <UserRound size={20} />
            </div>
        )}
    </div>
);

const MarksEntry = ({ exam, students = [] }) => {
    const router = useRouter();
    const listRef = useRef(null);
    const typeInfo = examTypeOf(exam.examType);

    // entries[studentId] = { marks: "42", absent: false }  (marks সবসময় string, খালি = বাকি)
    const [entries, setEntries] = useState(() => {
        const initial = {};

        students.forEach((student) => {
            initial[student.studentId] = {
                marks: student.status === "present" && student.marks !== null ? String(student.marks) : "",
                absent: student.status === "absent",
            };
        });

        return initial;
    });

    const [search, setSearch] = useState("");
    const [view, setView] = useState("all");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text }

    const getEntry = (id) => entries[id] || { marks: "", absent: false };

    const isInvalid = (id) => {
        const { marks, absent } = getEntry(id);

        if (absent || marks === "") return false;

        const value = Number(marks);

        return !Number.isFinite(value) || value < 0 || value > exam.totalMarks;
    };

    const stateOf = (id) => {
        const { marks, absent } = getEntry(id);

        if (absent) return "absent";
        return marks === "" ? "pending" : "entered";
    };

    // ---------- Counts ----------
    const counts = useMemo(() => {
        const result = { entered: 0, absent: 0, pending: 0 };

        students.forEach((student) => {
            const { marks, absent } = entries[student.studentId] || { marks: "", absent: false };

            if (absent) result.absent += 1;
            else if (marks === "") result.pending += 1;
            else result.entered += 1;
        });

        return result;
    }, [students, entries]);

    const invalidCount = students.filter((student) => isInvalid(student.studentId)).length;

    // ---------- Real-time search + filter (সাথে সাথে কাজ করে) ----------
    const visible = useMemo(() => {
        const query = search.trim().toLowerCase();

        return students.filter((student) => {
            if (view !== "all" && stateOf(student.studentId) !== view) return false;
            if (!query) return true;

            return (
                student.fullName?.toLowerCase().includes(query) ||
                student.studentId?.toLowerCase().includes(query) ||
                String(student.schoolRoll || "").toLowerCase().includes(query)
            );
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [students, entries, search, view]);

    // ---------- Handlers ----------
    const setMarks = (id, value) => {
        setMessage(null);
        setEntries((prev) => ({ ...prev, [id]: { marks: value, absent: false } }));
    };

    const setAbsent = (id, absent) => {
        setMessage(null);
        setEntries((prev) => ({ ...prev, [id]: { marks: "", absent } }));
    };

    // Enter চাপলে পরের জনের ঘরে চলে যায় (দ্রুত ইনপুটের জন্য)
    const handleKeyDown = (e) => {
        if (e.key !== "Enter") return;

        e.preventDefault();

        const inputs = Array.from(listRef.current.querySelectorAll("input[data-mark-input]:not(:disabled)"));
        const next = inputs[inputs.indexOf(e.currentTarget) + 1];

        if (next) {
            next.focus();
            next.select();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        if (invalidCount > 0) {
            setMessage({
                type: "error",
                text: `${invalidCount} জনের নম্বর ভুল। নম্বর ০ থেকে ${formatMarks(exam.totalMarks)} এর মধ্যে হতে হবে।`,
            });
            return;
        }

        // সার্চে লুকানো student-রাও সাথে যায়, তাদের নম্বর অক্ষুণ্ণ থাকে
        const payload = students.map((student) => {
            const { marks, absent } = getEntry(student.studentId);

            return {
                studentId: student.studentId,
                absent,
                marks: absent || marks === "" ? null : Number(marks),
            };
        });

        try {
            setSaving(true);

            const data = await saveExamMarks(exam._id, payload);

            if (!data?.success) {
                throw new Error(data?.message || "Marks save failed");
            }

            setMessage({
                type: "success",
                text: `সংরক্ষণ হয়েছে: ${data.saved} জনের নম্বর, ${data.absent} জন অনুপস্থিত।`,
            });
            router.refresh();
        } catch (error) {
            console.error(error);
            setMessage({ type: "error", text: error.message || "Something went wrong." });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl space-y-5">
            {/* Header */}
            <div className="space-y-3">
                <Link
                    href="/exam"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                >
                    <ArrowLeft size={16} />
                    সব Exam
                </Link>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{exam.title}</h1>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className={`rounded-md px-2 py-1 font-medium ${typeInfo.badge}`}>{typeInfo.label}</span>
                            {exam.subject && <span>{exam.subject}</span>}
                            {exam.chapter && <span>· {exam.chapter}</span>}
                            <span>· {exam.className}</span>
                            <span>· {exam.batchName || "All batches"}</span>
                            <span>· {formatExamDate(exam.examDate)}</span>
                        </div>
                    </div>

                    <Link
                        href={`/exam/${exam._id}/result`}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                    >
                        <Trophy size={17} />
                        ফলাফল দেখুন
                    </Link>
                </div>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    ["Total Marks", formatMarks(exam.totalMarks), "text-slate-900"],
                    ["Pass Marks", formatMarks(exam.passMarks), "text-slate-900"],
                    ["ইনপুট হয়েছে", `${counts.entered + counts.absent}/${students.length}`, "text-emerald-700"],
                    ["বাকি", counts.pending, "text-amber-600"],
                ].map(([label, value, color]) => (
                    <div key={label} className="rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-4">
                        <p className="text-xs text-slate-400">{label}</p>
                        <p className={`mt-1 text-xl font-bold ${color}`}>{value}</p>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSubmit}>
                {/* Filters */}
                <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 sm:p-4">
                    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100">
                        <Search size={18} className="shrink-0 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, ID or roll..."
                            aria-label="Search students"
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
                            value={view}
                            onChange={(e) => setView(e.target.value)}
                            aria-label="Filter students"
                            className="w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                        >
                            {VIEW_OPTIONS.map((option) => (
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

                {/* Student list */}
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                    <div className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">খাতার নম্বর</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                নম্বর লিখে Enter চাপলে পরের জনের ঘরে যাবে। অনুপস্থিত হলে টিক দিন।
                            </p>
                        </div>

                        <span className="w-fit rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            {visible.length} Students
                        </span>
                    </div>

                    <ul ref={listRef} className="divide-y divide-slate-100">
                        {visible.map((student, index) => {
                            const { marks, absent } = getEntry(student.studentId);
                            const invalid = isInvalid(student.studentId);

                            return (
                                <li
                                    key={student.studentId}
                                    className="flex flex-wrap items-center gap-3 px-3 py-3 transition hover:bg-emerald-50/40 sm:px-4"
                                >
                                    <span className="w-6 shrink-0 text-xs text-slate-400">{index + 1}</span>

                                    <Avatar student={student} />

                                    <div className="min-w-0 flex-1 basis-40">
                                        <p className="truncate text-sm font-semibold text-slate-900">{student.fullName}</p>
                                        <p className="truncate text-xs text-slate-400">
                                            {student.studentId}
                                            {student.schoolRoll ? ` · Roll ${student.schoolRoll}` : ""}
                                            {` · ${student.batchName}`}
                                        </p>
                                    </div>

                                    <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-medium text-amber-700">
                                        <input
                                            type="checkbox"
                                            checked={absent}
                                            onChange={(e) => setAbsent(student.studentId, e.target.checked)}
                                            className="size-4 accent-amber-600"
                                        />
                                        Absent
                                    </label>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <input
                                            type="number"
                                            inputMode="decimal"
                                            data-mark-input
                                            min="0"
                                            max={exam.totalMarks}
                                            step="any"
                                            value={marks}
                                            disabled={absent}
                                            onChange={(e) => setMarks(student.studentId, e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            onWheel={(e) => e.currentTarget.blur()}
                                            placeholder={absent ? "—" : "0"}
                                            aria-label={`${student.fullName} এর নম্বর`}
                                            aria-invalid={invalid}
                                            className={`w-24 rounded-lg border px-3 py-2 text-right text-sm font-semibold outline-none transition disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-300 ${invalid
                                                ? "border-red-400 bg-red-50 text-red-700 focus:ring-4 focus:ring-red-100"
                                                : "border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                                                }`}
                                        />
                                        <span className="text-xs text-slate-400">/ {formatMarks(exam.totalMarks)}</span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Empty state */}
                    {visible.length === 0 && (
                        <div className="px-4 py-12 text-center">
                            <Users size={35} className="mx-auto mb-3 text-slate-300" />
                            <p className="text-sm font-medium text-slate-600">
                                {students.length === 0
                                    ? "এই class/batch-এ কোনো active student নেই।"
                                    : "কোনো শিক্ষার্থী পাওয়া যায়নি।"}
                            </p>
                        </div>
                    )}
                </div>

                {/* Save bar */}
                <div className="sticky bottom-3 z-10 mt-5 flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <div className="text-center text-xs text-slate-500 sm:text-left sm:text-sm">
                        <p>
                            ইনপুট {counts.entered} · অনুপস্থিত {counts.absent} · বাকি {counts.pending}
                        </p>
                        {invalidCount > 0 && (
                            <p className="mt-1 font-medium text-red-600">{invalidCount} জনের নম্বর ভুল</p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        {message && (
                            <p
                                role="status"
                                className={`text-center text-sm font-medium sm:text-left ${message.type === "success" ? "text-emerald-700" : "text-red-600"
                                    }`}
                            >
                                {message.text}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={students.length === 0 || saving}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                        >
                            <Check size={18} />
                            {saving ? "Saving..." : "Save Marks"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default MarksEntry;
