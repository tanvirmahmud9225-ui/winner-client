"use client";

import { UserRound } from "lucide-react";

const STATUS_STYLE = {
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-slate-100 text-slate-600",
    completed: "bg-sky-50 text-sky-700",
    suspended: "bg-red-50 text-red-700",
};

export const StatusBadge = ({ status }) => (
    <span
        className={`inline-block rounded-md px-2 py-1 text-xs font-medium capitalize ${STATUS_STYLE[status] || "bg-slate-100 text-slate-600"
            }`}
    >
        {status || "N/A"}
    </span>
);

const formatDate = (value) => {
    if (!value) return "";

    return new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
};

const Item = ({ label, value }) => (
    <div className="min-w-0">
        <dt className="text-xs text-slate-400">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-800">
            {value || value === 0 ? value : "N/A"}
        </dd>
    </div>
);

const Section = ({ title, children }) => (
    <section>
        <h3 className="mb-3 border-b border-slate-100 pb-2 text-sm font-semibold text-emerald-700">
            {title}
        </h3>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
    </section>
);

const StudentDetails = ({ student }) => {
    const { father = {}, mother = {}, guardian = {}, referredBy = {} } = student;

    return (
        <div className="space-y-6">
            {/* Top */}
            <div className="flex items-center gap-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-full bg-gray-100">
                    {student.profileImage ? (
                        <img
                            src={student.profileImage}
                            alt={student.fullName || "Student"}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-gray-400">
                            <UserRound size={36} />
                        </div>
                    )}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-lg font-bold text-slate-900">{student.fullName}</p>
                    <p className="text-sm text-slate-500">{student.studentId}</p>
                    <div className="mt-1">
                        <StatusBadge status={student.status} />
                    </div>
                </div>
            </div>

            <Section title="Basic Information">
                <Item label="Student ID" value={student.studentId} />
                <Item label="Academic Year" value={student.academicYear} />
                <Item label="Class" value={student.className} />
                <Item label="Batch" value={student.batchName} />
                <Item label="Group" value={student.group} />
                <Item label="Gender" value={student.gender} />
                <Item label="Date of Birth" value={formatDate(student.dateOfBirth)} />
            </Section>

            <Section title="Father">
                <Item label="Name" value={father.name} />
                <Item label="Occupation" value={father.occupation} />
                <Item label="Phone" value={father.phone} />
            </Section>

            <Section title="Mother">
                <Item label="Name" value={mother.name} />
                <Item label="Occupation" value={mother.occupation} />
                <Item label="Phone" value={mother.phone} />
            </Section>

            <Section title="Guardian">
                <Item label="Name" value={guardian.name} />
                <Item label="Relation" value={guardian.relation} />
                <Item label="Phone" value={guardian.phone} />
            </Section>

            <Section title="Address">
                <Item label="Present Address" value={student.presentAddress} />
                <Item label="Permanent Address" value={student.permanentAddress} />
            </Section>

            <Section title="School">
                <Item label="School Name" value={student.schoolName} />
                <Item label="School Roll" value={student.schoolRoll} />
            </Section>

            <Section title="Referral">
                <Item label="Referred By" value={referredBy.name} />
                <Item label="Referrer Phone" value={referredBy.phone} />
            </Section>

            <Section title="Fees">
                <Item label="Admission Fee" value={student.admissionFee} />
                <Item label="Monthly Fee" value={student.monthlyFee} />
            </Section>
        </div>
    );
};

export default StudentDetails;