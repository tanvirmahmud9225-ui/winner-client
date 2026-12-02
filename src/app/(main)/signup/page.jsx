"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    setLoading(false);

    if (signUpError) {
      console.error("SignUp Error:", signUpError);
      setError(
        signUpError.message ||
          signUpError.statusText ||
          "অ্যাকাউন্ট তৈরি করা যায়নি। অনুগ্রহ করে project_1 সার্ভার রিস্টার্ট করে আবার চেষ্টা করুন।"
      );
      return;
    }

    router.push("/profile");
    router.refresh();
  };

  const handleGoogleSignUp = async () => {
    setError("");
    setGoogleLoading(true);
    const { error: googleError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/profile",
    });

    if (googleError) {
      setGoogleLoading(false);
      setError(
        googleError.message ||
          "Google লগইন চালু করতে .env ফাইলে GOOGLE_CLIENT_ID ও GOOGLE_CLIENT_SECRET সেট করুন।"
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#111010] text-white flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#18181b] p-7 sm:p-9 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            হোম পেজ
          </Link>
          <Image
            src="/winner-emblem.jpg"
            alt="Winner Learning Point"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
          />
        </div>

        <h1 className="text-2xl font-bold text-white">নতুন অ্যাকাউন্ট তৈরি করুন</h1>
        <p className="mt-1 text-sm text-white/65">
          সাইনআপ করলে ডিফল্টভাবে Student অ্যাকাউন্ট তৈরি হবে
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          disabled={googleLoading || loading}
          onClick={handleGoogleSignUp}
          className="mt-6 w-full h-11 rounded-xl border-white/20 bg-white text-slate-900 hover:bg-slate-100 font-semibold"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
          )}
          Sign up with Google
        </Button>

        <div className="my-6 flex items-center gap-3 text-xs text-white/40">
          <div className="h-px flex-1 bg-white/15" />
          <span>অথবা ইমেইল দিয়ে</span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <form onSubmit={handleSignUp} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-white/85">
              পুরো নাম
            </Label>
            <Input
              id="name"
              type="text"
              required
              placeholder="আপনার নাম লিখুন"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 rounded-xl border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-white/85">
              ইমেইল
            </Label>
            <Input
              id="email"
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-white/85">
              পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
            </Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl border-white/15 bg-white/5 text-white placeholder:text-white/40"
            />
          </div>

          <Button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full h-11 rounded-xl bg-[#D4A373] text-[#111010] hover:bg-[#e2b88d] font-semibold"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            অ্যাকাউন্ট তৈরি করুন
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-white/65">
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link href="/signin" className="text-[#D4A373] font-semibold hover:underline">
            Sign In করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
