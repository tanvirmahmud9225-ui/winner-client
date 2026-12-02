"use client";

import { useState } from "react";
import { EXAM_TYPES } from "@/lib/examConfig";

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

const Field = ({ label, required, hint, children }) => (
    <label className="block min-w-0">
        <span className="mb-1 block text-xs font-medium text-slate-500">
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
        {children}
        {hint && <span className="mt-1 block text-[11px] text-slate-400">{hint}</span>}
    </label>
);

// নতুন exam তৈরি ও exam edit — দুই কাজেই এই ফর্ম
// exam না দিলে "নতুন", দিলে "edit"
const ExamForm = ({ exam = null, classes = [], batches = [], saving, error, onSubmit, onCancel }) => {
    const isEdit = Boolean(exam);

    // খাতা ইনপুট হয়ে গেলে class/batch বদলানো যায় না (backend-ও আটকায়)
    const locked = isEdit && exam.recorded > 0;

    const [examType, setExamType] = useState(exam?.examType || "weekly");
    const [total, setTotal] = useState(exam ? String(exam.totalMarks) : "");
    const [pass, setPass] = useState(exam ? String(exam.passMarks) : "");
    const [passTouched, setPassTouched] = useState(isEdit);

    // Pass marks নিজে না বদলালে মোট নম্বরের ৩৩% নিজে থেকে বসবে
    const handleTotalChange = (e) => {
        const value = e.target.value;
        setTotal(value);

        if (!passTouched) {
            const number = Number(value);
            setPass(number > 0 ? String(Math.ceil(number * 0.33)) : "");
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const get = (key) => String(formData.get(key) ?? "").trim();

        onSubmit({
            title: get("title"),
            examType,
            subject: get("subject"),
            chapter: get("chapter"),
            className: get("className"),
            batchName: get("batchName"),
            examDate: get("examDate"),
            totalMarks: Number(total),
            passMarks: Number(pass),
            note: get("note"),
        });
    };

    const today = new Date().toLocaleDateString("en-CA");

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* কোনো ধরন বেছে নিলে নিচের ঘরগুলো সেই অনুযায়ী মিলে যায় */}
            <div>
                <span className="mb-2 block text-xs font-medium text-slate-500">
                    পরীক্ষার ধরন<span className="ml-0.5 text-red-500">*</span>
                </span>
                <div className="flex flex-wrap gap-2">
                    {EXAM_TYPES.map((type) => (
                        <button
                            key={type.value}
                            type="button"
                            onClick={() => setExamType(type.value)}
                            aria-pressed={examType === type.value}
                            className={`rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${examType === type.value
                                ? "bg-[#0F2A24] text-white"
                                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                                }`}
                        >
                            {type.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <Field label="Exam Title" required>
                        <input
                            name="title"
                            defaultValue={exam?.title}
                            required
                            placeholder="যেমন: সাপ্তাহিক পরীক্ষা - ১ম সপ্তাহ"
                            className={inputClass}
                        />
                    </Field>
                </div>

                <Field label="Subject (বিষয়)">
                    <input
                        name="subject"
                        defaultValue={exam?.subject}
                        placeholder="যেমন: গণিত"
                        className={inputClass}
                    />
                </Field>

                <Field label="Chapter / Topic" required={examType === "chapterModelTest"}>
                    <input
                        name="chapter"
                        defaultValue={exam?.chapter}
                        required={examType === "chapterModelTest"}
                        placeholder="যেমন: অধ্যায় ৩ - বীজগণিত"
                        className={inputClass}
                    />
                </Field>

                <Field label="Class" required hint={locked ? "খাতা ইনপুট হয়ে গেছে, তাই বদলানো যাবে না" : undefined}>
                    <input
                        name="className"
                        list="exam-class-list"
                        defaultValue={exam?.className}
                        required
                        disabled={locked}
                        autoComplete="off"
                        className={inputClass}
                    />
                    <datalist id="exam-class-list">
                        {classes.map((item) => (
                            <option key={item} value={item} />
                        ))}
                    </datalist>
                </Field>

                <Field label="Batch" hint="খালি রাখলে ওই class-এর সব batch">
                    <input
                        name="batchName"
                        list="exam-batch-list"
                        defaultValue={exam?.batchName}
                        disabled={locked}
                        autoComplete="off"
                        className={inputClass}
                    />
                    <datalist id="exam-batch-list">
                        {batches.map((item) => (
                            <option key={item} value={item} />
                        ))}
                    </datalist>
                </Field>

                <Field label="Exam Date" required>
                    <input
                        type="date"
                        name="examDate"
                        defaultValue={exam?.examDate ? exam.examDate.slice(0, 10) : today}
                        required
                        className={inputClass}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                    <Field label="Total Marks" required>
                        <input
                            type="number"
                            min="1"
                            step="any"
                            value={total}
                            onChange={handleTotalChange}
                            required
                            className={inputClass}
                        />
                    </Field>

                    <Field label="Pass Marks" required>
                        <input
                            type="number"
                            min="0"
                            max={total || undefined}
                            step="any"
                            value={pass}
                            onChange={(e) => {
                                setPassTouched(true);
                                setPass(e.target.value);
                            }}
                            required
                            className={inputClass}
                        />
                    </Field>
                </div>

                <div className="sm:col-span-2">
                    <Field label="Note (ঐচ্ছিক)">
                        <textarea
                            name="note"
                            defaultValue={exam?.note}
                            rows={2}
                            className={inputClass}
                        />
                    </Field>
                </div>
            </div>

            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                    {error}
                </p>
            )}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                    className="rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#0F2A24] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Saving..." : isEdit ? "Update Exam" : "Create Exam"}
                </button>
            </div>
        </form>
    );
};

export default ExamForm;
