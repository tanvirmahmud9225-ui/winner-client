// src/lib/examConfig.js
// পরীক্ষার ধরন, ফলাফলের রঙ ও তারিখের format এক জায়গায়
// নতুন ধরন লাগলে backend-এর exam.model.js এর EXAM_TYPES-এও যোগ করুন

export const EXAM_TYPES = [
    { value: "weekly", label: "সাপ্তাহিক পরীক্ষা", badge: "bg-sky-50 text-sky-700" },
    { value: "classTest", label: "ক্লাস টেস্ট", badge: "bg-emerald-50 text-emerald-700" },
    { value: "modelTest", label: "মডেল টেস্ট", badge: "bg-violet-50 text-violet-700" },
    { value: "chapterModelTest", label: "চ্যাপ্টার ভিত্তিক মডেল টেস্ট", badge: "bg-amber-50 text-amber-700" },
    { value: "other", label: "অন্যান্য", badge: "bg-slate-100 text-slate-600" },
];

export const examTypeOf = (value) =>
    EXAM_TYPES.find((type) => type.value === value) || EXAM_TYPES[EXAM_TYPES.length - 1];

export const RESULT_STYLE = {
    pass: { label: "Pass", className: "bg-emerald-50 text-emerald-700" },
    fail: { label: "Fail", className: "bg-red-50 text-red-700" },
    absent: { label: "Absent", className: "bg-amber-50 text-amber-700" },
    pending: { label: "Pending", className: "bg-slate-100 text-slate-600" },
};

export const formatExamDate = (value) => {
    if (!value) return "";

    return new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
};

// ১২.৫ → "12.5", ১৫ → "15"
export const formatMarks = (value) =>
    value === null || value === undefined ? "-" : String(Number(value));
