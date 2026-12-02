"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Save, Shield, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function ProfilePage() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const user = session?.user;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [address, setAddress] = useState("");
  const [bio, setBio] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (user && !initialized) {
    setName(user.name || "");
    setPhone(user.phone || "");
    setStudentClass(user.studentClass || "");
    setAddress(user.address || "");
    setBio(user.bio || "");
    setInitialized(true);
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { error: updateError } = await authClient.updateUser({
      name,
      phone,
      studentClass,
      address,
      bio,
    });

    setSaving(false);

    if (updateError) {
      setError(updateError.message || "প্রোফাইল আপডেট করা যায়নি।");
      return;
    }

    await refetch();
    setMessage("আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে!");
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin mr-2" />
        প্রোফাইল লোড হচ্ছে...
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const roleLabel =
    user.role === "admin"
      ? "Admin"
      : user.role === "staff"
      ? "Staff"
      : "Student";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Profile Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.image || ""} alt={user.name || "User"} />
            <AvatarFallback className="bg-[#0F2A24] text-white text-lg font-bold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user.name}</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full bg-emerald-100 px-3.5 py-1.5 text-xs font-bold text-emerald-800">
          <Shield className="h-3.5 w-3.5" />
          Role: {roleLabel}
        </span>
      </div>

      {/* Edit Profile Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <User className="h-5 w-5 text-[#0F2A24]" />
          <h2 className="text-lg font-bold text-slate-900">
            প্রোফাইল তথ্য আপডেট করুন
          </h2>
        </div>

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">নাম</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">ফোন নম্বর</Label>
              <Input
                id="phone"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="studentClass">শ্রেণি / ব্যাচ</Label>
              <Input
                id="studentClass"
                placeholder="যেমন: Class 10 / SSC"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">ঠিকানা</Label>
              <Input
                id="address"
                placeholder="Chapai Nawabganj"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">নিজের সম্পর্কে (Bio)</Label>
            <Textarea
              id="bio"
              rows={3}
              placeholder="আপনার লক্ষ্য বা পছন্দের বিষয় লিখুন..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="bg-[#0F2A24] text-white hover:bg-[#173f36] px-6"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            প্রোফাইল সেভ করুন
          </Button>
        </form>
      </div>
    </div>
  );
}
