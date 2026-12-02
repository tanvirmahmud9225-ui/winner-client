"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ImagePlus, UserRound, X } from "lucide-react";
import { addStudent } from "@/lib/action/addStudent";
import { imageUpload } from "@/lib/imageAction/imageUpload";

const ACADEMIC_YEARS = [2026, 2027, 2028];
const GENDERS = ["Male", "Female", "Other"];
const STATUSES = ["active", "inactive", "completed", "suspended"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // ৫ MB

// বাংলাদেশি মোবাইল নম্বর: 017XXXXXXXX (১১ সংখ্যা), SMS এই ফরম্যাটেই যায়
const PHONE_PATTERN = "01[3-9][0-9]{8}";
const PHONE_HINT = "১১ সংখ্যার নম্বর দিন, যেমন 01712345678";

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const Field = ({ label, required, children }) => (
    <label className="block min-w-0">
        <span className="mb-1 block text-xs font-medium text-slate-500">
            {label}
            {required && <span className="ml-0.5 text-red-500">*</span>}
        </span>
        {children}
    </label>
);

const Section = ({ title, children }) => (
    <section className="rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-5">
        <h2 className="mb-4 border-b border-slate-100 pb-2 text-sm font-semibold text-emerald-700">
            {title}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
);

const AddStudentForm = ({ classes = [], batches = [] }) => {
    const formRef = useRef(null);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [imageFile, setImageFile] = useState(null);

    // ছবির প্রিভিউ
    const preview = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : ""), [imageFile]);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("শুধু ছবি (JPG, PNG) দেওয়া যাবে।");
            e.target.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError("ছবির সাইজ ৫ MB এর বেশি হতে পারবে না।");
            e.target.value = "";
            return;
        }

        setError("");
        setImageFile(file);
    };

    const removeImage = () => {
        setImageFile(null);

        const input = formRef.current?.elements.namedItem("profileImageFile");
        if (input) input.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const form = e.currentTarget;
        const formData = new FormData(form);
        const get = (key) => String(formData.get(key) ?? "").trim();

        setError("");
        setSuccess("");

        try {
            setSaving(true);

            // ছবি দিলে আগে আপলোড, তারপর তার লিংক student-এর সাথে জমা
            let profileImage = "";

            if (imageFile) {
                const uploaded = await imageUpload(imageFile);

                if (!uploaded?.url) {
                    throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন বা ছবি ছাড়া জমা দিন।");
                }

                profileImage = uploaded.url;
            }

            const payload = {
                studentId: get("studentId"),
                academicYear: Number(get("academicYear")),
                className: get("className"),
                batchName: get("batchName"),
                group: get("group"),
                fullName: get("fullName"),
                dateOfBirth: get("dateOfBirth"),
                gender: get("gender"),
                status: get("status"),
                profileImage,
                father: {
                    name: get("father.name"),
                    occupation: get("father.occupation"),
                    phone: get("father.phone"),
                },
                mother: {
                    name: get("mother.name"),
                    occupation: get("mother.occupation"),
                    phone: get("mother.phone"),
                },
                guardian: {
                    name: get("guardian.name"),
                    relation: get("guardian.relation"),
                    phone: get("guardian.phone"),
                },
                presentAddress: get("presentAddress"),
                permanentAddress: get("permanentAddress"),
                schoolName: get("schoolName"),
                schoolRoll: get("schoolRoll"),
                referredBy: {
                    name: get("referredBy.name"),
                    phone: get("referredBy.phone"),
                },
                admissionFee: Number(get("admissionFee")),
                monthlyFee: Number(get("monthlyFee")),
            };

            const data = await addStudent(payload);

            if (!data?.success) {
                throw new Error(data?.message || "Student যোগ করা যায়নি");
            }

            form.reset();
            setImageFile(null);
            setSuccess(`${payload.fullName} (${payload.studentId}) সফলভাবে যোগ করা হয়েছে।`);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            console.error(err);
            setError(err.message || "Something went wrong.");
            window.scrollTo({ top: 0, behavior: "smooth" });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="mx-auto w-full  space-y-4 sm:space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Add Student</h1>
                <p className="mt-1 text-sm text-slate-500">
                    নতুন শিক্ষার্থীর তথ্য দিন। <span className="text-red-500">*</span> চিহ্নিত ঘরগুলো অবশ্যই পূরণ করতে হবে।
                </p>
            </div>

            {/* Success */}
            {success && (
                <div
                    role="status"
                    className="flex flex-col gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 sm:flex-row sm:items-center sm:justify-between"
                >
                    <span className="flex items-start gap-2">
                        <Check size={18} className="mt-0.5 shrink-0" />
                        {success}
                    </span>
                    <Link href="/allStudent" className="font-semibold underline underline-offset-2">
                        সব শিক্ষার্থী দেখুন
                    </Link>
                </div>
            )}

            {/* Error */}
            {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                    {error}
                </p>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* Class / Batch সাজেশন */}
                <datalist id="class-options">
                    {classes.map((c) => (
                        <option key={c} value={c} />
                    ))}
                </datalist>
                <datalist id="batch-options">
                    {batches.map((b) => (
                        <option key={b} value={b} />
                    ))}
                </datalist>

                {/* ছবি */}
                <section className="rounded-2xl bg-white p-3 ring-1 ring-slate-200 sm:p-5">
                    <h2 className="mb-4 border-b border-slate-100 pb-2 text-sm font-semibold text-emerald-700">
                        Profile Photo (ঐচ্ছিক)
                    </h2>

                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                        <div className="size-24 shrink-0 overflow-hidden rounded-full bg-gray-100 ring-1 ring-slate-200">
                            {preview ? (
                                <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex h-full items-center justify-center text-gray-400">
                                    <UserRound size={40} />
                                </div>
                            )}
                        </div>

                        <div className="flex w-full flex-col gap-2 sm:w-auto">
                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-emerald-400 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
                                <ImagePlus size={18} />
                                {imageFile ? "ছবি বদলান" : "ছবি বেছে নিন"}
                                <input
                                    type="file"
                                    name="profileImageFile"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="sr-only"
                                />
                            </label>

                            {imageFile && (
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                                >
                                    <X size={16} />
                                    ছবি সরান
                                </button>
                            )}

                            <p className="text-center text-xs text-slate-400 sm:text-left">
                                JPG বা PNG, সর্বোচ্চ ৫ MB
                            </p>
                        </div>
                    </div>
                </section>

                <Section title="Basic Information">
                    <Field label="Student ID" required>
                        <input name="studentId" required placeholder="যেমন: SPT-2026-014" className={inputClass} />
                    </Field>

                    <Field label="Full Name" required>
                        <input name="fullName" required className={inputClass} />
                    </Field>

                    <Field label="Academic Year" required>
                        <select name="academicYear" defaultValue={ACADEMIC_YEARS[0]} required className={inputClass}>
                            {ACADEMIC_YEARS.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Class" required>
                        <input name="className" list="class-options" required className={inputClass} />
                    </Field>

                    <Field label="Batch" required>
                        <input name="batchName" list="batch-options" required className={inputClass} />
                    </Field>

                    <Field label="Group">
                        <input name="group" className={inputClass} />
                    </Field>

                    <Field label="Date of Birth" required>
                        <input type="date" name="dateOfBirth" required className={inputClass} />
                    </Field>

                    <Field label="Gender" required>
                        <select name="gender" defaultValue="" required className={inputClass}>
                            <option value="" disabled>
                                বেছে নিন
                            </option>
                            {GENDERS.map((g) => (
                                <option key={g} value={g}>
                                    {g}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Status">
                        <select name="status" defaultValue="active" className={inputClass}>
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </Field>
                </Section>

                <Section title="Father">
                    <Field label="Name" required>
                        <input name="father.name" required className={inputClass} />
                    </Field>
                    <Field label="Occupation">
                        <input name="father.occupation" className={inputClass} />
                    </Field>
                    <Field label="Phone" required>
                        <input
                            name="father.phone"
                            type="tel"
                            inputMode="tel"
                            required
                            pattern={PHONE_PATTERN}
                            title={PHONE_HINT}
                            placeholder="01XXXXXXXXX"
                            className={inputClass}
                        />
                    </Field>
                </Section>

                <Section title="Mother">
                    <Field label="Name" required>
                        <input name="mother.name" required className={inputClass} />
                    </Field>
                    <Field label="Occupation">
                        <input name="mother.occupation" className={inputClass} />
                    </Field>
                    <Field label="Phone">
                        <input
                            name="mother.phone"
                            type="tel"
                            inputMode="tel"
                            pattern={PHONE_PATTERN}
                            title={PHONE_HINT}
                            placeholder="01XXXXXXXXX"
                            className={inputClass}
                        />
                    </Field>
                </Section>

                <Section title="Guardian (Absent SMS এই নম্বরে যাবে)">
                    <Field label="Name" required>
                        <input name="guardian.name" required className={inputClass} />
                    </Field>
                    <Field label="Relation" required>
                        <input name="guardian.relation" required placeholder="যেমন: Father" className={inputClass} />
                    </Field>
                    <Field label="Phone" required>
                        <input
                            name="guardian.phone"
                            type="tel"
                            inputMode="tel"
                            required
                            pattern={PHONE_PATTERN}
                            title={PHONE_HINT}
                            placeholder="01XXXXXXXXX"
                            className={inputClass}
                        />
                    </Field>
                </Section>

                <Section title="Address">
                    <Field label="Present Address" required>
                        <input name="presentAddress" required className={inputClass} />
                    </Field>
                    <Field label="Permanent Address">
                        <input name="permanentAddress" className={inputClass} />
                    </Field>
                </Section>

                <Section title="School">
                    <Field label="School Name" required>
                        <input name="schoolName" required className={inputClass} />
                    </Field>
                    <Field label="School Roll">
                        <input name="schoolRoll" className={inputClass} />
                    </Field>
                </Section>

                <Section title="Referral">
                    <Field label="Referred By">
                        <input name="referredBy.name" className={inputClass} />
                    </Field>
                    <Field label="Referrer Phone">
                        <input
                            name="referredBy.phone"
                            type="tel"
                            inputMode="tel"
                            pattern={PHONE_PATTERN}
                            title={PHONE_HINT}
                            placeholder="01XXXXXXXXX"
                            className={inputClass}
                        />
                    </Field>
                </Section>

                <Section title="Fees">
                    <Field label="Admission Fee" required>
                        <input
                            type="number"
                            min="0"
                            name="admissionFee"
                            defaultValue="0"
                            required
                            className={inputClass}
                        />
                    </Field>
                    <Field label="Monthly Fee" required>
                        <input type="number" min="0" name="monthlyFee" required className={inputClass} />
                    </Field>
                </Section>

                {/* Buttons */}
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        type="reset"
                        onClick={() => {
                            setImageFile(null);
                            setError("");
                            setSuccess("");
                        }}
                        disabled={saving}
                        className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Clear
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 rounded-lg bg-[#0F2A24] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#16403a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Check size={18} />
                        {saving ? "Saving..." : "Add Student"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddStudentForm;