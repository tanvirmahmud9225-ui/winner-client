"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";

const bnNumber = new Intl.NumberFormat("bn-BD", { useGrouping: false });
const bn = (value) => bnNumber.format(value);

const CELL = {
    present: { text: "P", className: "text-emerald-700" },
    absent: { text: "A", className: "print-exact bg-red-100 font-bold text-red-700" },
    leave: { text: "L", className: "print-exact bg-amber-100 font-bold text-amber-700" },
};

const HistoryPrint = ({
    rows = [],
    total = 0,
    daysInMonth = 30,
    month,
    filters = {},
    printedAt,
    todayKey,
}) => {
    const pathName = usePathname();

    const { name = "", studentId = "", className = "", batchName = "" } = filters;

    const [year, monthNumber] = month.split("-").map(Number);
    const monthLabel = new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleString("bn-BD", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });

    const allDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    // প্রতিদিনের মোট Present / Absent / Leave (ছাপা হওয়া সব student মিলিয়ে)
    const dayTotals = {};
    allDays.forEach((day) => {
        dayTotals[day] = { present: 0, absent: 0, leave: 0, recorded: 0 };
    });
    rows.forEach((row) => {
        Object.entries(row.days).forEach(([day, status]) => {
            const entry = dayTotals[day];
            if (!entry) return;
            if (entry[status] !== undefined) entry[status] += 1;
            entry.recorded += 1;
        });
    });

    // শুক্রবারে কেউ attendance না নিলে ওই কলাম বাদ (যেমন ছবিতে)। নেওয়া হলে কলাম থাকবে।
    const isFriday = (day) => new Date(Date.UTC(year, monthNumber - 1, day)).getUTCDay() === 5;
    const hiddenFridays = allDays.filter((day) => isFriday(day) && dayTotals[day].recorded === 0);
    const days = allDays.filter((day) => !hiddenFridays.includes(day));

    // আজ পর্যন্ত কোন দিনগুলো "অতীত": যেদিন কারও attendance নেই সেদিন M, ভবিষ্যতের দিন "-"
    const currentMonth = todayKey.slice(0, 7);
    const lastPastDay =
        month < currentMonth ? daysInMonth : month === currentMonth ? Number(todayKey.slice(8, 10)) : 0;

    // "ফিরে যান" লিংক: /history/print → /history (একই ফিল্টারসহ)
    const backParams = new URLSearchParams();
    [["month", month], ["name", name], ["studentId", studentId], ["className", className], ["batchName", batchName]].forEach(
        ([key, value]) => {
            if (value) backParams.set(key, value);
        }
    );
    const backHref = `${pathName.replace(/\/print$/, "")}?${backParams.toString()}`;

    // পেজ খুললে নিজে থেকেই print ডায়ালগ আসবে
    useEffect(() => {
        const timer = setTimeout(() => window.print(), 600);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="mx-auto w-full min-w-0 max-w-[1500px] space-y-4 print:max-w-none print:space-y-0">
            {/* কাগজে A4 landscape, ছোট margin */}
            <style>{`
                @page { size: A4 landscape; margin: 8mm; }
                @media print {
                    .print-exact { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    tr { break-inside: avoid; }
                }
            `}</style>

            {/* Toolbar (কাগজে আসবে না) */}
            <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between sm:p-4 print:hidden">
                <div className="min-w-0">
                    <h1 className="text-lg font-bold text-slate-900">Print Preview</h1>
                    <p className="text-sm text-slate-500">
                        কাগজ A4 Landscape এ ছাপা হবে। Print ডায়ালগে &quot;Background graphics&quot; চালু রাখলে A ও L-এর রঙ আসবে।
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <a
                        href={backHref}
                        className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        <ArrowLeft size={18} />
                        Back
                    </a>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98]"
                    >
                        <Printer size={18} />
                        Print
                    </button>
                </div>
            </div>

            {/* Report */}
            <div className="rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-6 print:rounded-none print:p-0 print:ring-0">
                <header className="mb-2 text-center">
                    <h2 className="text-lg font-bold text-slate-900 sm:text-xl print:text-[15px]">
                        শিক্ষার্থীর হাজিরার তালিকা
                    </h2>
                </header>

                {/* দ্রষ্টব্য */}
                <p className="print-exact mb-2 rounded border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11px] leading-relaxed text-slate-700 print:text-[9px]">
                    <b>দ্রষ্টব্য:</b> এই তালিকায় মাসের প্রতিটি দিন অনুযায়ী শিক্ষার্থীর হাজিরা দেখানো হয়েছে।
                    প্রতিটি ঘরের মান: <b>P</b> = উপস্থিত, <b>A</b> = অনুপস্থিত, <b>L</b> = ছুটি,{" "}
                    <b>M</b> = যেদিন হাজিরা নেওয়া হয়নি, <b>-</b> = রেকর্ড নেই।
                    {hiddenFridays.length > 0 && " যে শুক্রবারে হাজিরা নেওয়া হয়নি, সেই দিন তালিকায় দেখানো হয়নি।"}{" "}
                    <b>মোট</b> = ঐ শিক্ষার্থীর মোট উপস্থিত / অনুপস্থিত / ছুটি সংখ্যা।
                </p>

                {/* তথ্য লাইন */}
                <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-700 print:text-[10px]">
                    {hiddenFridays.length > 0 && (
                        <span>
                            শুক্রবারগুলো: <b>{hiddenFridays.map((d) => bn(d)).join(", ")}</b>
                        </span>
                    )}
                    <span>
                        রিপোর্ট মাস: <b>{monthLabel}</b>
                    </span>
                    <span>
                        শ্রেণী: <b>{className || "সকল"}</b>
                    </span>
                    <span>
                        ব্যাচ: <b>{batchName || "সকল"}</b>
                    </span>
                    {name && (
                        <span>
                            নাম: <b>{name}</b>
                        </span>
                    )}
                    {studentId && (
                        <span>
                            আইডি: <b>{studentId}</b>
                        </span>
                    )}
                    <span>
                        মোট শিক্ষার্থী: <b>{bn(total)}</b>
                    </span>
                    <span>
                        প্রিন্ট তারিখ: <b>{printedAt}</b>
                    </span>
                </div>

                {total > rows.length && (
                    <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 print:hidden">
                        মোট {bn(total)} জনের মধ্যে প্রথম {bn(rows.length)} জন দেখানো হচ্ছে। ফিল্টার দিয়ে সংখ্যা কমিয়ে ছাপুন।
                    </p>
                )}

                {/* ছোট স্ক্রিনে ডানে-বাঁয়ে scroll, কাগজে পুরোটা একসাথে */}
                <div className="overflow-x-auto print:overflow-visible">
                    <table className="w-full min-w-[1000px] table-fixed border-collapse text-[10px] print:min-w-0 print:text-[8.5px]">
                        <colgroup>
                            <col className="w-[8mm]" />
                            <col className="w-[52mm]" />
                            {days.map((day) => (
                                <col key={day} />
                            ))}
                            <col className="w-[8mm]" />
                            <col className="w-[8mm]" />
                            <col className="w-[8mm]" />
                        </colgroup>

                        <thead className="print-exact bg-slate-100">
                            {/* সারি ১: প্রতিদিনের P / A / L যোগফল */}
                            <tr>
                                <th rowSpan={2} className="border border-slate-400 px-1 py-1 text-center">
                                    #
                                </th>
                                <th rowSpan={2} className="border border-slate-400 px-1.5 py-1 text-left">
                                    নাম
                                </th>

                                {days.map((day) => {
                                    const t = dayTotals[day];

                                    return (
                                        <th
                                            key={day}
                                            className="border border-slate-400 px-0 py-0.5 text-center text-[7px] font-medium leading-tight print:text-[6.5px]"
                                        >
                                            <div>P:{bn(t.present)}</div>
                                            <div>A:{bn(t.absent)}</div>
                                            <div>L:{bn(t.leave)}</div>
                                        </th>
                                    );
                                })}

                                <th colSpan={3} className="border border-slate-400 px-1 py-1 text-center">
                                    মোট
                                </th>
                            </tr>

                            {/* সারি ২: তারিখ */}
                            <tr>
                                {days.map((day) => (
                                    <th key={day} className="border border-slate-400 px-0 py-1 text-center">
                                        {bn(day)}
                                    </th>
                                ))}
                                <th className="border border-slate-400 px-0 py-1 text-center text-emerald-700">P</th>
                                <th className="border border-slate-400 px-0 py-1 text-center text-red-700">A</th>
                                <th className="border border-slate-400 px-0 py-1 text-center text-amber-700">L</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map((row, index) => (
                                <tr key={row.studentId}>
                                    <td className="border border-slate-300 px-1 py-1 text-center">{bn(index + 1)}</td>

                                    <td className="border border-slate-300 px-1.5 py-1 text-left">
                                        <p className="truncate font-medium text-slate-900">
                                            {row.studentId} - {row.fullName}
                                        </p>
                                    </td>

                                    {days.map((day) => {
                                        const cell = CELL[row.days[day]];
                                        const notTaken = !cell && day <= lastPastDay && dayTotals[day].recorded === 0;

                                        return (
                                            <td
                                                key={day}
                                                className={`border border-slate-300 px-0 py-1 text-center ${cell
                                                    ? cell.className
                                                    : notTaken
                                                        ? "font-semibold text-slate-500"
                                                        : "text-slate-300"
                                                    }`}
                                            >
                                                {cell ? cell.text : notTaken ? "M" : "-"}
                                            </td>
                                        );
                                    })}

                                    <td className="border border-slate-300 px-0 py-1 text-center font-semibold text-emerald-700">
                                        {bn(row.present)}
                                    </td>
                                    <td className="border border-slate-300 px-0 py-1 text-center font-semibold text-red-700">
                                        {bn(row.absent)}
                                    </td>
                                    <td className="border border-slate-300 px-0 py-1 text-center font-semibold text-amber-700">
                                        {bn(row.leave)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {rows.length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-500">
                        এই ফিল্টারে কোনো তথ্য পাওয়া যায়নি।
                    </p>
                )}
            </div>
        </div>
    );
};

export default HistoryPrint;