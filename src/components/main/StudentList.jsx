"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Download,
    Eye,
    Pencil,
    Search,
    Trash2,
    UserRound,
    Users,
    X,
} from "lucide-react";
import Modal from "./Modal";
import StudentDetails, { StatusBadge } from "./StudentDetails";
import StudentEditForm from "./StudentEditForm";
import { deleteStudent, updateStudent } from "@/lib/action/studentActions";

const LIMIT_OPTIONS = [10, 25, 50, 100, 500, 1000, 1500];
const STATUS_OPTIONS = ["active", "inactive", "completed", "suspended"];

// Excel ডাউনলোডের জন্য backend ঠিকানা (পরে .env.local-এ NEXT_PUBLIC_API_URL দিলে সেটা ব্যবহার হবে)
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const selectClass = `${inputClass} cursor-pointer appearance-none pr-10`;

const Chevron = () => (
    <ChevronDown
        size={18}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
    />
);

const Avatar = ({ student, size = "size-10", icon = 20 }) => (
    <div className={`${size} shrink-0 overflow-hidden rounded-full bg-gray-100`}>
        {student.profileImage ? (
            <img
                src={student.profileImage}
                alt={student.fullName || "Student"}
                className="h-full w-full object-cover"
            />
        ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
                <UserRound size={icon} />
            </div>
        )}
    </div>
);

const getPhone = (student) => student.guardian?.phone || student.father?.phone || "N/A";

const StudentList = ({
    students = [],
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

    const { search = "", className = "", batchName = "", status = "" } = filters;
    const hasFilter = Boolean(search || className || batchName || status);

    // modal: null | { type: "details" | "edit" | "delete", student }
    const [modal, setModal] = useState(null);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [notice, setNotice] = useState(null); // { type: "success" | "error", text }

    const startNumber = (page - 1) * limit;

    // বর্তমান ফিল্টারে মেলে এমন সব student (সব পেজ) Excel-এ যাবে
    const exportParams = new URLSearchParams();
    [["search", search], ["className", className], ["batchName", batchName], ["status", status]].forEach(
        ([key, value]) => {
            if (value) exportParams.set(key, value);
        }
    );
    const exportQuery = exportParams.toString();
    const exportUrl = `${API_URL}/api/students/export${exportQuery ? `?${exportQuery}` : ""}`;

    // ---------- Filters (সব backend-এ হয়) ----------
    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const params = new URLSearchParams();

        ["search", "className", "batchName", "status", "limit"].forEach((key) => {
            const value = String(formData.get(key) || "").trim();
            if (value) params.set(key, value);
        });

        setNotice(null);
        router.push(`${pathName}?${params.toString()}`);
    };

    const submitOnChange = (e) => e.currentTarget.form?.requestSubmit();

    const goToPage = (nextPage) => {
        const params = new URLSearchParams();
        const current = { search, className, batchName, status, limit: String(limit) };

        Object.entries(current).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });

        params.set("page", String(nextPage));
        router.push(`${pathName}?${params.toString()}`);
    };

    // ---------- Modal ----------
    const closeModal = () => {
        if (saving) return;
        setModal(null);
        setFormError("");
    };

    const openModal = (type, student) => {
        setNotice(null);
        setFormError("");
        setModal({ type, student });
    };

    // ---------- Update ----------
    const handleUpdate = async (payload) => {
        try {
            setSaving(true);
            setFormError("");

            const data = await updateStudent(modal.student._id, payload);

            if (!data?.success) {
                throw new Error(data?.message || "Update failed");
            }

            setModal(null);
            setNotice({ type: "success", text: `${data.data.fullName}-এর তথ্য আপডেট হয়েছে।` });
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
        const target = modal.student;

        try {
            setSaving(true);
            setFormError("");

            const data = await deleteStudent(target._id);

            if (!data?.success) {
                throw new Error(data?.message || "Delete failed");
            }

            setModal(null);
            setNotice({ type: "success", text: `${target.fullName} মুছে ফেলা হয়েছে।` });

            // পেজের শেষ জনকে মুছলে আগের পেজে যাও
            if (students.length === 1 && page > 1) goToPage(page - 1);
            else router.refresh();
        } catch (error) {
            console.error(error);
            setFormError(error.message || "Something went wrong.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto w-full  space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Students</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        শিক্ষার্থীদের তথ্য দেখুন, আপডেট করুন বা মুছুন।
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Users size={18} className="shrink-0 text-emerald-600" />
                        {hasFilter ? "Found" : "Total"}: {total}
                    </div>

                    {total > 0 ? (
                        <a
                            href={exportUrl}
                            download
                            title="বর্তমান ফিল্টার অনুযায়ী সব পেজের student Excel-এ ডাউনলোড হবে"
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:w-auto"
                        >
                            <Download size={18} />
                            Download Excel ({total})
                        </a>
                    ) : (
                        <button
                            type="button"
                            disabled
                            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white opacity-50 sm:w-auto"
                        >
                            <Download size={18} />
                            Download Excel
                        </button>
                    )}
                </div>
            </div>

            {/* Filters: মোবাইলে ১ কলাম, ট্যাবলেটে ২, ল্যাপটপে ৪, বড় স্ক্রিনে ৬ */}
            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 sm:p-4 lg:grid-cols-4 xl:grid-cols-6"
            >
                <input
                    key={`search-${search}`}
                    type="text"
                    name="search"
                    defaultValue={search}
                    placeholder="Search by name, ID or phone..."
                    aria-label="Search students"
                    className={`${inputClass} sm:col-span-2 lg:col-span-4 xl:col-span-2`}
                />

                <div className="relative w-full min-w-0">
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
                    <Chevron />
                </div>

                <div className="relative w-full min-w-0">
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
                    <Chevron />
                </div>

                <div className="relative w-full min-w-0">
                    <select
                        key={`status-${status}`}
                        name="status"
                        defaultValue={status}
                        onChange={submitOnChange}
                        aria-label="Filter by status"
                        className={selectClass}
                    >
                        <option value="">All status</option>
                        {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                    <Chevron />
                </div>

                <div className="relative w-full min-w-0">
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
                    <Chevron />
                </div>

                <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row lg:col-span-4 xl:col-span-6">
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
                            onClick={() => router.push(pathName)}
                            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            <X size={18} />
                            Clear
                        </button>
                    )}
                </div>
            </form>

            {/* Notice */}
            {notice && (
                <p
                    role="status"
                    className={`rounded-lg px-4 py-3 text-sm font-medium ${notice.type === "success"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                        }`}
                >
                    {notice.text}
                </p>
            )}

            {/* List container */}
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                {/* Desktop table (বড় স্ক্রিন, ১২৮০px+) */}
                <div className="hidden xl:block">
                    <table className="w-full table-fixed text-left">
                        <colgroup>
                            <col className="w-[6%]" />
                            <col className="w-[28%]" />
                            <col className="w-[16%]" />
                            <col className="w-[15%]" />
                            <col className="w-[10%]" />
                            <col className="w-[10%]" />
                            <col className="w-[15%]" />
                        </colgroup>

                        <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                            <tr>
                                <th className="px-3 py-4">#</th>
                                <th className="px-3 py-4">Student</th>
                                <th className="px-3 py-4">Student ID</th>
                                <th className="px-3 py-4">Phone</th>
                                <th className="px-3 py-4">Class</th>
                                <th className="px-3 py-4">Status</th>
                                <th className="px-3 py-4 text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {students.map((student, index) => (
                                <tr key={student._id} className="transition hover:bg-emerald-50/40">
                                    <td className="px-3 py-4 text-sm text-slate-500">
                                        {startNumber + index + 1}
                                    </td>

                                    <td className="px-3 py-4">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar student={student} />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900">
                                                    {student.fullName}
                                                </p>
                                                <p className="truncate text-xs text-slate-400">{student.batchName}</p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-3 py-4">
                                        <span className="inline-block max-w-full truncate rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                                            {student.studentId}
                                        </span>
                                    </td>

                                    <td className="truncate px-3 py-4 text-sm text-slate-600">
                                        {getPhone(student)}
                                    </td>

                                    <td className="truncate px-3 py-4 text-sm text-slate-600">
                                        {student.className}
                                    </td>

                                    <td className="px-3 py-4">
                                        <StatusBadge status={student.status} />
                                    </td>

                                    <td className="px-3 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openModal("details", student)}
                                                aria-label={`View details of ${student.fullName}`}
                                                title="Details"
                                                className="grid size-9 place-items-center rounded-lg text-sky-600 transition hover:bg-sky-50"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openModal("edit", student)}
                                                aria-label={`Edit ${student.fullName}`}
                                                title="Edit"
                                                className="grid size-9 place-items-center rounded-lg text-emerald-600 transition hover:bg-emerald-50"
                                            >
                                                <Pencil size={18} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openModal("delete", student)}
                                                aria-label={`Delete ${student.fullName}`}
                                                title="Delete"
                                                className="grid size-9 place-items-center rounded-lg text-red-600 transition hover:bg-red-50"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile / tablet / ছোট ল্যাপটপে কার্ড */}
                <div className="grid grid-cols-1 gap-3 bg-slate-50/60 p-3 sm:grid-cols-2 sm:p-4 xl:hidden">
                    {students.map((student, index) => (
                        <div
                            key={student._id}
                            className="flex min-w-0 flex-col rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:p-4"
                        >
                            {/* উপরে: ছবি, নাম, ID, status */}
                            <div className="flex min-w-0 items-start gap-3">
                                <Avatar student={student} size="size-12" icon={22} />

                                <div className="min-w-0 flex-1">
                                    <h3 className="truncate text-sm font-semibold text-slate-900">
                                        {student.fullName}
                                    </h3>
                                    <p className="mt-0.5 truncate text-xs text-slate-500">{student.studentId}</p>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <StatusBadge status={student.status} />
                                    <span className="text-[11px] text-slate-400">
                                        #{startNumber + index + 1}
                                    </span>
                                </div>
                            </div>

                            {/* তথ্য */}
                            <div className="my-3 grid grid-cols-2 gap-3 border-y border-slate-100 py-3">
                                <div className="min-w-0">
                                    <p className="text-[11px] text-slate-400">Phone</p>
                                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                                        {getPhone(student)}
                                    </p>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] text-slate-400">Class</p>
                                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                                        {student.className || "N/A"}
                                    </p>
                                </div>
                                <div className="col-span-2 min-w-0">
                                    <p className="text-[11px] text-slate-400">Batch</p>
                                    <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                                        {student.batchName || "N/A"}
                                    </p>
                                </div>
                            </div>

                            {/* Actions: আঙুলে চাপার মতো বড় বাটন */}
                            <div className="mt-auto grid grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    onClick={() => openModal("details", student)}
                                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 active:scale-[0.98]"
                                >
                                    <Eye size={16} />
                                    Details
                                </button>
                                <button
                                    type="button"
                                    onClick={() => openModal("edit", student)}
                                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 active:scale-[0.98]"
                                >
                                    <Pencil size={16} />
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => openModal("delete", student)}
                                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 active:scale-[0.98]"
                                >
                                    <Trash2 size={16} />
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty state */}
                {students.length === 0 && (
                    <div className="px-4 py-12 text-center">
                        <Users size={35} className="mx-auto mb-3 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                            {hasFilter
                                ? "এই ফিল্টারে কোনো শিক্ষার্থী পাওয়া যায়নি।"
                                : "কোনো শিক্ষার্থী নেই।"}
                        </p>
                    </div>
                )}

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                    <p className="text-center text-xs text-slate-500 sm:text-left sm:text-sm">
                        {total === 0
                            ? "No students"
                            : `Showing ${startNumber + 1}-${startNumber + students.length} of ${total} students`}
                    </p>

                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                        <button
                            type="button"
                            onClick={() => goToPage(page - 1)}
                            disabled={page <= 1}
                            className="flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                            <ChevronLeft size={16} />
                            Prev
                        </button>

                        <span className="whitespace-nowrap px-1 text-xs text-slate-600 sm:px-2 sm:text-sm">
                            Page {page} of {totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() => goToPage(page + 1)}
                            disabled={page >= totalPages}
                            className="flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Details popup */}
            {modal?.type === "details" && (
                <Modal title="Student Details" onClose={closeModal}>
                    <StudentDetails student={modal.student} />
                </Modal>
            )}

            {/* Edit popup */}
            {modal?.type === "edit" && (
                <Modal title={`Edit: ${modal.student.fullName}`} onClose={closeModal}>
                    <StudentEditForm
                        student={modal.student}
                        saving={saving}
                        error={formError}
                        onSubmit={handleUpdate}
                        onCancel={closeModal}
                    />
                </Modal>
            )}

            {/* Delete confirm popup */}
            {modal?.type === "delete" && (
                <Modal title="Delete Student" onClose={closeModal} size="max-w-md">
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            আপনি কি নিশ্চিত যে{" "}
                            <b className="break-words text-slate-900">
                                {modal.student.fullName} ({modal.student.studentId})
                            </b>{" "}
                            -কে মুছে ফেলতে চান? এটা আর ফেরানো যাবে না।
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
                                {saving ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default StudentList;