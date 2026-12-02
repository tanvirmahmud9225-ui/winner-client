"use client";

const inputClass =
    "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

const Field = ({ label, children }) => (
    <label className="block min-w-0">
        <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
        {children}
    </label>
);

const Section = ({ title, children }) => (
    <section>
        <h3 className="mb-3 border-b border-slate-100 pb-2 text-sm font-semibold text-emerald-700">
            {title}
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
);

const ACADEMIC_YEARS = [2026, 2027, 2028];
const GENDERS = ["Male", "Female", "Other"];
const STATUSES = ["active", "inactive", "completed", "suspended"];

const StudentEditForm = ({ student, saving, error, onSubmit, onCancel }) => {
    const { father = {}, mother = {}, guardian = {}, referredBy = {} } = student;

    const years = ACADEMIC_YEARS.includes(student.academicYear)
        ? ACADEMIC_YEARS
        : [...ACADEMIC_YEARS, student.academicYear];

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);
        const get = (key) => String(formData.get(key) ?? "").trim();

        onSubmit({
            academicYear: Number(get("academicYear")),
            className: get("className"),
            batchName: get("batchName"),
            group: get("group"),
            fullName: get("fullName"),
            dateOfBirth: get("dateOfBirth"),
            gender: get("gender"),
            status: get("status"),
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
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <Section title="Basic Information">
                <Field label="Student ID (বদলানো যাবে না)">
                    <input
                        type="text"
                        value={student.studentId}
                        disabled
                        className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-400`}
                    />
                </Field>

                <Field label="Full Name">
                    <input name="fullName" defaultValue={student.fullName} required className={inputClass} />
                </Field>

                <Field label="Academic Year">
                    <select name="academicYear" defaultValue={student.academicYear} className={inputClass}>
                        {years.map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Class">
                    <input name="className" defaultValue={student.className} required className={inputClass} />
                </Field>

                <Field label="Batch">
                    <input name="batchName" defaultValue={student.batchName} required className={inputClass} />
                </Field>

                <Field label="Group">
                    <input name="group" defaultValue={student.group} className={inputClass} />
                </Field>

                <Field label="Date of Birth">
                    <input
                        type="date"
                        name="dateOfBirth"
                        defaultValue={student.dateOfBirth ? student.dateOfBirth.slice(0, 10) : ""}
                        required
                        className={inputClass}
                    />
                </Field>

                <Field label="Gender">
                    <select name="gender" defaultValue={student.gender} className={inputClass}>
                        {GENDERS.map((g) => (
                            <option key={g} value={g}>
                                {g}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Status">
                    <select name="status" defaultValue={student.status} className={inputClass}>
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </select>
                </Field>
            </Section>

            <Section title="Father">
                <Field label="Name">
                    <input name="father.name" defaultValue={father.name} required className={inputClass} />
                </Field>
                <Field label="Occupation">
                    <input name="father.occupation" defaultValue={father.occupation} className={inputClass} />
                </Field>
                <Field label="Phone">
                    <input name="father.phone" defaultValue={father.phone} required className={inputClass} />
                </Field>
            </Section>

            <Section title="Mother">
                <Field label="Name">
                    <input name="mother.name" defaultValue={mother.name} required className={inputClass} />
                </Field>
                <Field label="Occupation">
                    <input name="mother.occupation" defaultValue={mother.occupation} className={inputClass} />
                </Field>
                <Field label="Phone">
                    <input name="mother.phone" defaultValue={mother.phone} className={inputClass} />
                </Field>
            </Section>

            <Section title="Guardian (SMS এই নম্বরে যায়)">
                <Field label="Name">
                    <input name="guardian.name" defaultValue={guardian.name} required className={inputClass} />
                </Field>
                <Field label="Relation">
                    <input name="guardian.relation" defaultValue={guardian.relation} required className={inputClass} />
                </Field>
                <Field label="Phone">
                    <input name="guardian.phone" defaultValue={guardian.phone} required className={inputClass} />
                </Field>
            </Section>

            <Section title="Address">
                <Field label="Present Address">
                    <input
                        name="presentAddress"
                        defaultValue={student.presentAddress}
                        required
                        className={inputClass}
                    />
                </Field>
                <Field label="Permanent Address">
                    <input name="permanentAddress" defaultValue={student.permanentAddress} className={inputClass} />
                </Field>
            </Section>

            <Section title="School">
                <Field label="School Name">
                    <input name="schoolName" defaultValue={student.schoolName} required className={inputClass} />
                </Field>
                <Field label="School Roll">
                    <input name="schoolRoll" defaultValue={student.schoolRoll} className={inputClass} />
                </Field>
            </Section>

            <Section title="Referral">
                <Field label="Referred By">
                    <input name="referredBy.name" defaultValue={referredBy.name} className={inputClass} />
                </Field>
                <Field label="Referrer Phone">
                    <input name="referredBy.phone" defaultValue={referredBy.phone} className={inputClass} />
                </Field>
            </Section>

            <Section title="Fees">
                <Field label="Admission Fee">
                    <input
                        type="number"
                        min="0"
                        name="admissionFee"
                        defaultValue={student.admissionFee}
                        required
                        className={inputClass}
                    />
                </Field>
                <Field label="Monthly Fee">
                    <input
                        type="number"
                        min="0"
                        name="monthlyFee"
                        defaultValue={student.monthlyFee}
                        required
                        className={inputClass}
                    />
                </Field>
            </Section>

            {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                    {error}
                </p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    className="rounded-lg border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-[#0F2A24] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#16403a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </form>
    );
};

export default StudentEditForm;