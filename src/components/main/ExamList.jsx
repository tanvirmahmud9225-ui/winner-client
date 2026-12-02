"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Pencil,
    Plus,
    Search,
    Trash2,
    Trophy,
    X,
} from "lucide-react";
import Modal from "./Modal";
import ExamForm from "./ExamForm";
import { createExam, deleteExam, updateExam } from "@/lib/action/examActions";
import { EXAM_TYPES, examTypeOf, formatExamDate, formatMarks } from "@/lib/examConfig";

const LIMIT_OPTIONS = [10, 25, 50, 100];

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const selectClass = `${inputClass} cursor-pointer appearance-none pr-10`;

const Chevron = () => (
    <ChevronDown
        size={18}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
    />
);

const TypeBadge = ({ type }) => {
    const info = examTypeOf(type);

    return (
        <span className={`inline-block rounded-md px-2 py-1 text-xs font-medium ${info.badge}`}>
            {info.label}
        </span>
    );
};

// কতজনের খাতা ইনপুট হয়েছে
const Progress = ({ recorded, totalStudents }) => {
    const percent = totalStudents > 0 ? Math.min(Math.round((recorded / totalStudents) * 100), 100) : 0;

    return (
        <div className="min-w-[96px]">
            <p className="text-xs font-medium text-slate-700">
                {recorded}/{totalStudents} জন
            </p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${percent}%` }} />
            </div>
        </div>
    );
};

const ExamList = ({
    exams = [],
    total = 0,
    page = 1,
    limit = 25,
    totalPages = 1,
    classes = [],
    batches = [],
    filters = {},
}) => {
    const router = useRouter();
    const pathName = usePathname();
    const [isPending, startTransition] = useTransition();

    const { search = "", examType = "", className = "", batchName = "", month = "" } = filters;
    const hasFilter = Boolean(search || examType || className || batchName || month);

    // সার্চ বারের লেখা — টাইপ করলেই এখানে বদলায়, একটু থেমে URL আপডেট হয়
    const [searchText, setSearchText] = useState(search);

    // সর্বশেষ যে সার্চ URL-এ পাঠানো হয়েছে (একই সার্চ বারবার পাঠানো আটকাতে)
    const lastSearch = useRef(search);

    // modal: null | { type: "create" | "edit" | "delete", exam? }
    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [notice, setNotice] = useState(null); // { type: "success" | "error", text }

    const startNumber = (page - 1) * limit;

    // ---------- Filters (সব backend-এ হয়) ----------
    // ফিল্টার বদলালে সাথে সাথে URL আপডেট, বোতাম চাপতে হয় না
    const navigate = useCallback(
        (changes) => {
            const next = {
                search: searchText.trim(),
                examType,
                className,
                batchName,
                month,
                limit: String(limit),
                ...changes,
            };
            const params = new URLSearchParams();

            Object.entries(next).forEach(([key, value]) => {
                if (value) params.set(key, value);
            });

            setNotice(null);

            startTransition(() => {
                router.replace(`${pathName}?${params.toString()}`, { scroll: false });
            });
        },
        [searchText, examType, className, batchName, month, limit, pathName, router]
    );

    // Real-time search: লেখা থামার ৩৫০ms পর নিজে থেকেই সার্চ
    useEffect(() => {
        const trimmed = searchText.trim();

        if (trimmed === lastSearch.current) return;

        const timer = setTimeout(() => {
            lastSearch.current = trimmed;
            navigate({ search: trimmed });
        }, 350);

        return () => clearTimeout(timer);
    }, [searchText, navigate]);

    const clearFilters = () => {
        lastSearch.current = "";
        setSearchText("");
        setNotice(null);
        startTransition(() => {
            router.replace(`${pathName}?limit=${limit}`, { scroll: false });
        });
    };

    const goToPage = (nextPage) => {
        const params = new URLSearchParams();
        const current = { search: searchText.trim(), examType, className, batchName, month, limit: String(limit) };

        Object.entries(current).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        params.set("page", String(nextPage));

        startTransition(() => {
            router.push(`${pathName}?${params.toString()}`);
        });
    };

    // ---------- Modal ----------
    const closeModal = () => {
        if (saving) return;
        setModal(null);
        setFormError("");
    };

    const openModal = (type, exam) => {
        setNotice(null);
        setFormError("");
        setModal({ type, exam });
    };

    // ---------- Create / Update ----------
    const handleSave = async (payload) => {
        const isEdit = modal.type === "edit";

        try {
            setSaving(true);
            setFormError("");

            const data = isEdit ? await updateExam(modal.exam._id, payload) : await createExam(payload);

            if (!data?.success) {
                throw new Error(data?.message || "Exam save failed");
            }

            setModal(null);
            setNotice({
                type: "success",
                text: isEdit
                    ? `"${data.data.title}" আপডেট হয়েছে।`
                    : `"${data.data.title}" তৈরি হয়েছে। এখন "খাতা ইনপুট" দিন।`,
            });
            router.refresh();
        } catch (error) {
            console.error(error);
            setFormError(error.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    // ---------- Delete ----------
    const handleDelete = async () => {
        const target = modal.exam;

        try {
            setSaving(true);
            setFormError("");

            const data = await deleteExam(target._id);

            if (!data?.success) {
                throw new Error(data?.message || "Delete failed");
            }

            setModal(null);
            setNotice({ type: "success", text: `"${target.title}" মুছে ফেলা হয়েছে।` });
            router.refresh();
        } catch (error) {
            console.error(error);
            setFormError(error.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    // একই বোতামগুলো table ও card দুই জায়গায়
    const renderActions = (exam) => (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                href={`/exam/${exam._id}/marks`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2A24] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#16403a]"
            >
                <ClipboardList size={15} />
                খাতা ইনপুট
            </Link>
            <Link
                href={`/exam/${exam._id}/result`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
                <Trophy size={15} />
                ফলাফল
            </Link>
            <button
                type="button"
                onClick={() => openModal("edit", exam)}
                aria-label={`Edit ${exam.title}`}
                className="grid size-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
                <Pencil size={16} />
            </button>
            <button
                type="button"
                onClick={() => openModal("delete", exam)}
                aria-label={`Delete ${exam.title}`}
                className="grid size-9 place-items-center rounded-lg text-red-500 transition hover:bg-red-50"
            >
                <Trash2 size={16} />
            </button>
        </div>
    );

    return (
        <div className="mx-auto w-full max-w-7xl space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Exams</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        পরীক্ষা তৈরি করুন, খাতার নম্বর ইনপুট দিন এবং ফলাফল তৈরি করুন।
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => openModal("create")}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                    <Plus size={18} />
                    New Exam
                </button>
            </div>

            {/* Notice */}
            {notice && (
                <p
                    role="status"
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${notice.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
                        }`}
                >
                    {notice.text}
                </p>
            )}

            {/* Filters — সবকিছু সাথে সাথে কাজ করে */}
            <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 sm:p-4 lg:grid-cols-6">
                <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100 sm:col-span-2">
                    <Search size={18} className="shrink-0 text-slate-400" />
                    <input
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Exam, subject বা chapter লিখুন..."
                        aria-label="Search exams"
                        className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none"
                    />
                    {searchText && (
                        <button
                            type="button"
                            onClick={() => setSearchText("")}
                            aria-label="Clear search"
                            className="shrink-0 text-slate-400 hover:text-slate-700"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <div className="relative w-full">
                    <select
                        value={examType}
                        onChange={(e) => navigate({ examType: e.target.value })}
                        aria-label="Filter by exam type"
                        className={selectClass}
                    >
                        <option value="">সব ধরন</option>
                        {EXAM_TYPES.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                    <Chevron />
                </div>

                <div className="relative w-full">
                    <select
                        value={className}
                        onChange={(e) => navigate({ className: e.target.value })}
                        aria-label="Filter by class"
                        className={selectClass}
                    >
                        <option value="">All classes</option>
                        {classes.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                    <Chevron />
                </div>

                <div className="relative w-full">
                    <select
                        value={batchName}
                        onChange={(e) => navigate({ batchName: e.target.value })}
                        aria-label="Filter by batch"
                        className={selectClass}
                    >
                        <option value="">All batches</option>
                        {batches.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                    <Chevron />
                </div>

                <input
                    type="month"
                    value={month}
                    onChange={(e) => navigate({ month: e.target.value })}
                    aria-label="Filter by month"
                    className={inputClass}
                />

                <div className="flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-6">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        {isPending ? "খোঁজা হচ্ছে..." : `মোট ${total} টি exam`}
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <select
                                value={String(limit)}
                                onChange={(e) => navigate({ limit: e.target.value })}
                                aria-label="Rows per page"
                                className={`${selectClass} w-28 py-2`}
                            >
                                {LIMIT_OPTIONS.map((option) => (
                                    <option key={option} value={option}>
                                        {option} / page
                                    </option>
                                ))}
                            </select>
                            <Chevron />
                        </div>

                        {hasFilter && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* List */}
            <div
                className={`overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition-opacity ${isPending ? "opacity-60" : ""
                    }`}
            >
                {/* Desktop table */}
                <div className="hidden lg:block">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                                <th className="px-3 py-4">#</th>
                                <th className="px-3 py-4">Exam</th>
                                <th className="px-3 py-4">Type</th>
                                <th className="px-3 py-4">Class / Batch</th>
                                <th className="px-3 py-4">Date</th>
                                <th className="px-3 py-4">Marks (Pass)</th>
                                <th className="px-3 py-4">খাতা</th>
                                <th className="px-3 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {exams.map((exam, index) => (
                                <tr key={exam._id} className="transition hover:bg-emerald-50/40">
                                    <td className="px-3 py-4 text-sm text-slate-500">{startNumber + index + 1}</td>

                                    <td className="px-3 py-4">
                                        <p className="text-sm font-semibold text-slate-900">{exam.title}</p>
                                        <p className="text-xs text-slate-400">
                                            {[exam.subject, exam.chapter].filter(Boolean).join(" · ") || "—"}
                                        </p>
                                    </td>

                                    <td className="px-3 py-4">
                                        <TypeBadge type={exam.examType} />
                                    </td>

                                    <td className="px-3 py-4 text-sm text-slate-600">
                                        {exam.className}
                                        <span className="block text-xs text-slate-400">
                                            {exam.batchName || "All batches"}
                                        </span>
                                    </td>

                                    <td className="px-3 py-4 text-sm text-slate-600">{formatExamDate(exam.examDate)}</td>

                                    <td className="px-3 py-4 text-sm text-slate-600">
                                        {formatMarks(exam.totalMarks)}
                                        <span className="text-xs text-slate-400"> ({formatMarks(exam.passMarks)})</span>
                                    </td>

                                    <td className="px-3 py-4">
                                        <Progress recorded={exam.recorded} totalStudents={exam.totalStudents} />
                                    </td>

                                    <td className="px-3 py-4">
                                        {renderActions(exam)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile and tablet cards */}
                <div className="grid grid-cols-1 gap-3 bg-slate-50/60 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
                    {exams.map((exam, index) => (
                        <div key={exam._id} className="min-w-0 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-semibold text-slate-900">{exam.title}</h3>
                                    <p className="mt-0.5 text-xs text-slate-400">
                                        {[exam.subject, exam.chapter].filter(Boolean).join(" · ") || "—"}
                                    </p>
                                </div>
                                <span className="shrink-0 text-xs text-slate-400">#{startNumber + index + 1}</span>
                            </div>

                            <div className="mt-2">
                                <TypeBadge type={exam.examType} />
                            </div>

                            <div className="my-3 grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                                {[
                                    ["Class", exam.className],
                                    ["Batch", exam.batchName || "All"],
                                    ["Date", formatExamDate(exam.examDate)],
                                ].map(([label, value]) => (
                                    <div key={label} className="min-w-0">
                                        <p className="text-[11px] text-slate-400">{label}</p>
                                        <p className="mt-1 truncate text-xs font-medium text-slate-700">{value}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="mb-3 flex items-center justify-between gap-3">
                                <p className="text-xs text-slate-500">
                                    Marks {formatMarks(exam.totalMarks)} (Pass {formatMarks(exam.passMarks)})
                                </p>
                                <Progress recorded={exam.recorded} totalStudents={exam.totalStudents} />
                            </div>

                            {renderActions(exam)}
                        </div>
                    ))}
                </div>

                {/* Empty state */}
                {exams.length === 0 && (
                    <div className="px-4 py-12 text-center">
                        <ClipboardList size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                            {hasFilter ? "এই ফিল্টারে কোনো exam পাওয়া যায়নি।" : "এখনও কোনো exam তৈরি করা হয়নি।"}
                        </p>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 p-3 sm:p-4">
                        <p className="text-xs text-slate-500 sm:text-sm">
                            Page {page} of {totalPages}
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => goToPage(page - 1)}
                                disabled={page <= 1}
                                aria-label="Previous page"
                                className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                type="button"
                                onClick={() => goToPage(page + 1)}
                                disabled={page >= totalPages}
                                aria-label="Next page"
                                className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Create / Edit */}
            {modal && (modal.type === "create" || modal.type === "edit") && (
                <Modal
                    title={modal.type === "edit" ? "Edit Exam" : "New Exam"}
                    onClose={closeModal}
                    size="max-w-2xl"
                >
                    <ExamForm
                        exam={modal.exam}
                        classes={classes}
                        batches={batches}
                        saving={saving}
                        error={formError}
                        onSubmit={handleSave}
                        onCancel={closeModal}
                    />
                </Modal>
            )}

            {/* Delete */}
            {modal?.type === "delete" && (
                <Modal title="Delete Exam" onClose={closeModal} size="max-w-md">
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{modal.exam.title}</span> মুছে ফেললে এর সব
                            ইনপুট দেওয়া নম্বর ও ফলাফলও মুছে যাবে। এটা আর ফেরানো যাবে না। নিশ্চিত?
                        </p>

                        {formError && (
                            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                                {formError}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={saving}
                                className="rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default ExamList;
