"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Search, Check, Users, UserRound, ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const STATUS_OPTIONS = [
    {
        value: "present",
        label: "Present",
        box: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
        accent: "accent-emerald-600",
    },
    {
        value: "absent",
        label: "Absent",
        box: "border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
        accent: "accent-red-600",
    },
    {
        value: "leave",
        label: "Leave",
        box: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100",
        accent: "accent-amber-600",
    },
];

// Desktop ও Mobile দুই জায়গায় একই radio গ্রুপ
const StatusPicker = ({ studentId, current, onChange, prefix, compact = false }) => (
    <div className={`grid grid-cols-3 ${compact ? "gap-1.5" : "gap-2"}`}>
        {STATUS_OPTIONS.map((opt) => (
            <label
                key={opt.value}
                className={`flex min-w-0 cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald-600 ${compact ? "py-2" : "py-2.5"
                    } ${opt.box}`}
            >
                <input
                    type="radio"
                    name={`${prefix}-status-${studentId}`}
                    value={opt.value}
                    checked={current === opt.value}
                    onChange={() => onChange(studentId, opt.value)}
                    className={`shrink-0 ${opt.accent}`}
                />
                <span>{opt.label}</span>
            </label>
        ))}
    </div>
);

// এখন শুধু Mobile/Tablet কার্ডে ব্যবহার হচ্ছে
const Avatar = ({ student, size = "h-10 w-10", icon = 20 }) => (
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

const Present = ({ students = [], batches = [], createStudentData }) => {
    const router = useRouter();
    const pathName = usePathname();
    const searchParams = useSearchParams();

    const selectedBatch = searchParams.get("batchName") || "";

    const [search, setSearch] = useState("");
    const [date, setDate] = useState("");
    const [attendance, setAttendance] = useState({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text }

    // Hydration mismatch এড়াতে তারিখ client-এ সেট করা হচ্ছে
    useEffect(() => {
        setDate(new Date().toLocaleDateString("en-CA"));
    }, []);

    // batches prop না দিলে students থেকে বের করা হবে
    const batchOptions = useMemo(() => {
        if (batches.length > 0) return batches;
        return [...new Set(students.map((s) => s.batchName).filter(Boolean))];
    }, [batches, students]);

    // Search
    const searchedStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return students;
        return students.filter(
            (s) =>
                s.fullName?.toLowerCase().includes(q) ||
                s.studentId?.toLowerCase().includes(q) ||
                String(s.schoolRoll || "").toLowerCase().includes(q)
        );
    }, [students, search]);

    // Batch filter: URL আপডেট করলে server component নতুন students পাঠাবে
    const handleBatchChange = (value) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) params.set("batchName", value);
        else params.delete("batchName");
        const qs = params.toString();
        router.push(qs ? `${pathName}?${qs}` : pathName);
    };

    const handleStatusChange = (studentId, status) => {
        setMessage(null);
        setAttendance((prev) => ({ ...prev, [studentId]: status }));
    };

    const getStatus = (id) => attendance[id] || "present";

    const counts = useMemo(() => {
        const c = { present: 0, absent: 0, leave: 0 };
        students.forEach((s) => {
            c[attendance[s._id] || "present"] += 1;
        });
        return c;
    }, [students, attendance]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        // Search দিয়ে লুকানো শিক্ষার্থীরাও (default: present) এর মধ্যে থাকবে
        const attendanceData = students.map((student) => ({
            studentId: student.studentId,
            fullName: student.fullName,
            batchName: student.batchName,
            className: student.className,
            date,
            status: getStatus(student._id),
        }));

        console.log(attendanceData);


        // try {
        //     setSaving(true);
        await createStudentData(attendanceData)
        //     const res = await fetch("http://localhost:4000/api/post/attendence", {
        //         method: "POST",
        //         headers: { "Content-Type": "application/json" },
        //         body: JSON.stringify(attendanceData),
        //     });
        //     const data = await res.json();
        //     if (!res.ok) throw new Error(data.message || "Attendance failed");
        //     setMessage({ type: "success", text: "Attendance saved successfully." });
        // } catch (error) {
        //     console.error(error);
        //     setMessage({ type: "error", text: error.message || "Something went wrong." });
        // } finally {
        //     setSaving(false);
        // }
    };

    return (
        <div className="mx-auto w-full space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Student Attendance</h1>
                    <p className="mt-1 text-sm text-slate-500">শিক্ষার্থীদের দৈনিক উপস্থিতি গ্রহণ করুন।</p>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Users size={18} className="text-emerald-600" />
                    Total Students: {students.length}
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Filters */}
                <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-3 sm:p-4">
                    {/* Date */}
                    <div className="flex min-w-0 items-center gap-2">
                        <CalendarDays size={19} className="shrink-0 text-emerald-600" />
                        <input
                            type="date"
                            name="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            aria-label="Attendance date"
                            className="w-full min-w-0 rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                        />
                    </div>

                    {/* Search */}
                    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100">
                        <Search size={18} className="shrink-0 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, ID or roll..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Search students"
                            className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none"
                        />
                    </div>

                    {/* Batch filter */}
                    <div className="relative w-full">
                        <select
                            name="batchName"
                            value={selectedBatch}
                            onChange={(e) => handleBatchChange(e.target.value)}
                            aria-label="Filter by batch"
                            className="w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm text-slate-700 outline-none transition hover:border-emerald-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                        >
                            <option value="">All batches</option>
                            {batchOptions.map((b) => (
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
                </div>

                {/* Attendance container */}
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                    {/* Header */}
                    <div className="flex flex-col gap-2 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">Student List</h2>
                            <p className="mt-1 text-xs text-slate-500">Select attendance status for each student.</p>
                        </div>

                        <span className="w-fit rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            {searchedStudents.length} Students
                        </span>
                    </div>

                    {/* Desktop table (৫টা কলাম: #, Name, ID, Class, Status) */}
                    <div className="hidden lg:block">
                        <table className="w-full table-fixed text-left">
                            <colgroup>
                                <col className="w-[6%]" />
                                <col className="w-[28%]" />
                                <col className="w-[18%]" />
                                <col className="w-[12%]" />
                                <col className="w-[36%]" />
                            </colgroup>

                            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                                <tr>
                                    <th className="px-3 py-4">#</th>
                                    <th className="px-3 py-4">Student Name</th>
                                    <th className="px-3 py-4">Student ID</th>
                                    <th className="px-3 py-4">Class</th>
                                    <th className="px-3 py-4 text-center">Attendance Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {searchedStudents.map((student, index) => (
                                    <tr key={student._id} className="transition hover:bg-emerald-50/40">
                                        <td className="px-3 py-4 text-sm text-slate-500">{index + 1}</td>

                                        <td className="px-3 py-4">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-900">
                                                    {student.fullName}
                                                </p>
                                                <p className="truncate text-xs text-slate-400">{student.batchName}</p>
                                            </div>
                                        </td>

                                        <td className="px-3 py-4">
                                            <span className="inline-block max-w-full truncate rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">
                                                {student.studentId}
                                            </span>
                                        </td>

                                        <td className="px-3 py-4 text-sm text-slate-600">{student.className}</td>

                                        <td className="px-3 py-4">
                                            <div className="mx-auto max-w-[350px]">
                                                <StatusPicker
                                                    studentId={student._id}
                                                    current={getStatus(student._id)}
                                                    onChange={handleStatusChange}
                                                    prefix="desktop"
                                                    compact
                                                />
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile and tablet cards */}
                    <div className="grid grid-cols-1 gap-3 bg-slate-50/60 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
                        {searchedStudents.map((student, index) => (
                            <div
                                key={student._id}
                                className="min-w-0 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:p-4"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <Avatar student={student} size="h-11 w-11" icon={21} />

                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate text-sm font-semibold text-slate-900">
                                            {student.fullName}
                                        </h3>
                                        <p className="mt-1 truncate text-xs text-slate-500">{student.studentId}</p>
                                    </div>

                                    <span className="shrink-0 text-xs text-slate-400">#{index + 1}</span>
                                </div>

                                <div className="my-3 grid grid-cols-3 gap-2 border-y border-slate-100 py-3">
                                    {[
                                        ["Roll", student.schoolRoll],
                                        ["Class", student.className],
                                        ["Batch", student.batchName],
                                    ].map(([label, value]) => (
                                        <div key={label} className="min-w-0">
                                            <p className="text-[11px] text-slate-400">{label}</p>
                                            <p className="mt-1 truncate text-xs font-medium text-slate-700">
                                                {value || "N/A"}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <p className="mb-2 text-xs font-medium text-slate-500">Attendance Status</p>

                                <StatusPicker
                                    studentId={student._id}
                                    current={getStatus(student._id)}
                                    onChange={handleStatusChange}
                                    prefix="mobile"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Empty state */}
                    {searchedStudents.length === 0 && (
                        <div className="px-4 py-12 text-center">
                            <Users size={35} className="mx-auto mb-3 text-slate-300" />
                            <p className="text-sm font-medium text-slate-600">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
                        </div>
                    )}

                    {/* Footer */}
                    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="text-center text-xs text-slate-500 sm:text-sm lg:text-left">
                            <p>
                                Showing {searchedStudents.length} of {students.length} students
                            </p>
                            <p className="mt-1">
                                Present {counts.present} · Absent {counts.absent} · Leave {counts.leave}
                            </p>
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
                                {saving ? "Saving..." : "Save Attendance"}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Present;