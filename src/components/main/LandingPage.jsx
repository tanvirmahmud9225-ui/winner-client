"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/main/ThemeToggle";
import { authClient } from "@/lib/auth-client";
import { getDefaultRouteForRole } from "@/lib/permissions";

const FACEBOOK_URL =
  "https://www.facebook.com/p/%E0%A6%89%E0%A6%87%E0%A6%A8%E0%A6%BE%E0%A6%B0-%E0%A6%B2%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%A8%E0%A6%BF%E0%A6%82-%E0%A6%AA%E0%A7%9F%E0%A7%87%E0%A6%A8%E0%A7%8D%E0%A6%9F-100092223992677/";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=H7WC%2BPRG+Chapai+Nawabganj";

const stats = [
  { icon: Star, value: "4.8 ★", label: "গুগল রিভিউ রেটিং" },
  { icon: Users, value: "11+", label: "ভেরিফাইড গুগল রিভিউ" },
  { icon: CheckCircle2, value: "100%", label: "ডিজিটাল উপস্থিতি ও SMS" },
  { icon: Clock, value: "10 AM", label: "সকাল থেকে অফিস খোলা" },
];

const benefits = [
  {
    title: "সুস্পষ্ট পাঠদান ও গাইডলাইন",
    description:
      "বিষয়ভিত্তিক অভিজ্ঞ শিক্ষকমণ্ডলীর মাধ্যমে প্রতিটি অধ্যায় সহজভাবে বোঝানো হয় এবং নিয়মিত লেকচার শিট দেওয়া হয়।",
    buttonText: "বিস্তারিত জানুন",
    href: "#programs",
    darkButton: false,
  },
  {
    title: "ডিজিটাল উপস্থিতি ও কেয়ার",
    description:
      "প্রতিদিন শিক্ষার্থীদের উপস্থিতি রেকর্ড করা হয় এবং অনুপস্থিত থাকলে অভিভাবকদের দ্রুত SMS-এর মাধ্যমে জানানো হয়।",
    buttonText: "বিস্তারিত জানুন",
    href: "#contact",
    darkButton: false,
  },
  {
    title: "নিয়মিত পরীক্ষা ও রেজাল্ট",
    description:
      "সাপ্তাহিক ও মাসিক মডেল টেস্টের মাধ্যমে শিক্ষার্থীদের অগ্রগতি পরিমাপ করে ডিজিটাল রেজাল্ট তৈরি করা হয়।",
    buttonText: "ড্যাশবোর্ড দেখুন",
    href: "/present",
    darkButton: true,
  },
];

const programs = [
  {
    id: "junior",
    icon: BookOpen,
    title: "জুনিয়র ফাউন্ডেশন (ক্লাস ৬ – ৮)",
    badge: "ক্লাস ৬ – ৮",
    description:
      "গণিত, ইংরেজি ও বিজ্ঞানের মূল ভিত্তি মজবুত করার জন্য নিয়মিত একাডেমিক ক্লাস ও মাসিক মূল্যায়ন।",
    highlights: ["সপ্তাহে ৫ দিন ক্লাস", "হ্যান্ডনোট ও শিট প্রদান", "দুর্বল শিক্ষার্থীদের এক্সট্রা কেয়ার"],
  },
  {
    id: "ssc",
    icon: GraduationCap,
    title: "এসএসসি (SSC) স্পেশাল ব্যাচ",
    badge: "ক্লাস ৯ – ১০",
    description:
      "বোর্ড পরীক্ষার পূর্ণাঙ্গ প্রস্তুতি, সৃজনশীল ও বহুনির্বাচনি প্রশ্নের নিয়মিত অনুশীলন ও সমাধান।",
    highlights: ["বিজ্ঞান ও মানবিক শাখা", "সাপ্তাহিক মডেল টেস্ট", "বিগত বোর্ড প্রশ্ন সমাধান"],
  },
  {
    id: "hsc",
    icon: Award,
    title: "এইচএসসি (HSC) একাডেমিক ব্যাচ",
    badge: "একাদশ – দ্বাদশ",
    description:
      "উচ্চমাধ্যমিক শিক্ষার্থীদের জন্য বিষয়ভিত্তিক গভীর আলোচনা ও চূড়ান্ত পরীক্ষার প্রস্তুতি।",
    highlights: ["বিষয়ভিত্তিক আলাদা ব্যাচ", "সলভ ক্লাস ও গাইডলাইন", "অভিভাবক মতবিনিময়"],
  },
  {
    id: "model",
    icon: TrendingUp,
    title: "সাপ্তাহিক মডেল টেস্ট ও সলভ ক্লাস",
    badge: "স্পেশাল কেয়ার",
    description:
      "পরীক্ষার ভীতি দূর করতে নিয়মিত সময় ধরে মডেল টেস্ট এবং প্রতিটি ভুলের সমাধান ক্লাস।",
    highlights: ["দ্রুত রেজাল্ট প্রকাশ", "লিখিত ও MCQ মূল্যায়ন", "ব্যক্তিগত অগ্রগতি ট্র্যাকিং"],
  },
];

const reviews = [
  {
    name: "অভিভাবক ও শিক্ষার্থী",
    role: "চাঁপাইনবাবগঞ্জ",
    quote:
      "পড়াশোনার পরিবেশ খুবই সুন্দর এবং শিক্ষকরা প্রতিটি শিক্ষার্থীকে আলাদাভাবে গুরুত্ব দিয়ে পড়ান।",
  },
  {
    name: "গুগল রিভিউ (4.8 ★)",
    role: "Winner Learning Point",
    quote:
      "নিয়মিত পরীক্ষা আর উপস্থিতির খবর পাওয়ায় অভিভাবক হিসেবে আমরা সবসময় নিশ্চিন্ত থাকতে পারি।",
  },
  {
    name: "প্রাক্তন শিক্ষার্থী",
    role: "এসএসসি ব্যাচ",
    quote:
      "চাঁপাইনবাবগঞ্জে একাডেমিক প্রস্তুতি ও সঠিক গাইডলাইনের জন্য অন্যতম নির্ভরযোগ্য কোচিং সেন্টার।",
  },
];

export default function LandingPage() {
  const [selectedProgram, setSelectedProgram] = useState(programs[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const dashboardHref = user ? getDefaultRouteForRole(user.role) : "/signin";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#0f0f10] dark:text-slate-100 transition-colors duration-300">
      {/* ================= STICKY ANIMATED PILL NAVBAR ================= */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "pt-2.5 px-3" : "pt-5 px-4"
        }`}
      >
        <nav
          className={`mx-auto max-w-6xl flex items-center justify-between rounded-full border backdrop-blur-lg transition-all duration-300 ${
            scrolled
              ? "border-white/20 bg-[#111010]/90 px-4 py-2 shadow-xl shadow-black/25 scale-[0.99]"
              : "border-white/15 bg-[#111010]/65 px-5 py-2.5"
          }`}
        >
          {/* Left: Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/winner-emblem.jpg"
              alt="Winner Learning Point Emblem"
              width={38}
              height={38}
              className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20"
            />
            <span className="text-sm sm:text-base font-semibold tracking-tight text-white">
              Winner Learning Point
            </span>
          </Link>

          {/* Center: Desktop Links */}
          <div className="hidden lg:flex items-center gap-6 text-sm text-white/80">
            <a href="#" className="flex items-center gap-1.5 text-white font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A373]" />
              Home
            </a>
            <a href="#benefits" className="hover:text-white transition">
              বৈশিষ্ট্য
            </a>
            <a href="#programs" className="hover:text-white transition">
              কোর্স ও ব্যাচ
            </a>
            <a href="#about" className="hover:text-white transition">
              আমাদের সম্পর্কে
            </a>
            <a href="#reviews" className="hover:text-white transition">
              রিভিউ
            </a>
            <Link href={dashboardHref} className="hover:text-[#D4A373] transition">
              {user?.role === "student" ? "My Profile" : "Dashboard"}
            </Link>
          </div>

          {/* Right: Theme Toggle + Login & Logout */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <div className="hidden sm:flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A373] px-4 py-1.5 text-sm font-semibold text-[#111010] hover:bg-[#e2b88d] transition"
                  >
                    {user.name?.split(" ")[0] || "Account"}
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="rounded-full border-white/25 bg-white/5 px-4 py-1.5 h-auto text-sm font-semibold text-white hover:bg-white/15 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    href="/signin"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A373] px-4 py-1.5 text-sm font-semibold text-[#111010] hover:bg-[#e2b88d] transition"
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden rounded-full border border-white/20 p-2 text-white"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mx-auto max-w-6xl mt-2 rounded-2xl border border-white/15 bg-[#1a1818]/95 backdrop-blur-lg p-4 flex flex-col gap-3 text-sm text-white lg:hidden shadow-xl">
            <a href="#benefits" onClick={() => setMobileMenuOpen(false)} className="py-1 text-white/85">
              বৈশিষ্ট্য
            </a>
            <a href="#programs" onClick={() => setMobileMenuOpen(false)} className="py-1 text-white/85">
              কোর্স ও ব্যাচ
            </a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1 text-white/85">
              আমাদের সম্পর্কে
            </a>
            <a href="#reviews" onClick={() => setMobileMenuOpen(false)} className="py-1 text-white/85">
              রিভিউ
            </a>
            <Link href={dashboardHref} className="py-1 text-[#D4A373] font-medium">
              {user?.role === "student" ? "My Profile" : "Dashboard"}
            </Link>
            <div className="flex gap-2 pt-2 border-t border-white/10">
              {user ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="flex-1 rounded-full border-white/25 bg-white/5 py-2 h-auto font-semibold text-white hover:bg-white/15 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              ) : (
                <>
                  <Link
                    href="/signin"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D4A373] py-2 font-semibold text-[#111010]"
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 py-2 font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ================= 1. DARK HERO ================= */}
      <section className="relative overflow-hidden bg-[#111010] text-white pt-20">
        {/* Subtle Warm & Violet Ambient Glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#D4A373]/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-[#A77BFF]/20 blur-3xl" />

        {/* Hero 2-Column Content */}
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-16 md:pt-16 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs sm:text-sm text-white/90 backdrop-blur">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>4.8 ★ (11 Google Reviews) • Chapai Nawabganj</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold leading-[1.2] tracking-tight">
              <span className="text-white">তোমার স্বপ্নগুলো সত্যি হোক </span>
              <span className="text-[#D4A373]">আমাদের সাথে</span>
            </h1>

            <p className="max-w-xl text-lg sm:text-xl font-medium text-white/85 leading-relaxed">
              চাঁপাইনবাবগঞ্জের <strong className="text-white font-bold">Winner Learning Point</strong>-এ আপনাকে স্বাগতম!
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm sm:text-base font-bold text-white/90 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D4A373] shrink-0" />
                <span>অভিজ্ঞ শিক্ষকমণ্ডলীর নিবিড় তত্ত্বাবধান</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D4A373] shrink-0" />
                <span>CQ + MCQ পূর্ণাঙ্গ বোর্ড প্রস্তুতি</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D4A373] shrink-0" />
                <span>ডিজিটাল উপস্থিতি ও অভিভাবক SMS</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#D4A373] shrink-0" />
                <span>সাপ্তাহিক মডেল টেস্ট ও মেধাতালিকা</span>
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#programs"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A373] px-7 py-3.5 text-sm sm:text-base font-bold text-[#111010] hover:bg-[#e2b88d] transition"
              >
                কোর্সগুলো দেখুন
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="tel:01717671579"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10 transition"
              >
                <Phone className="h-4 w-4" />
                01717-671579
              </a>
            </div>
          </div>

          {/* Right Column: Brand Logo Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-white/15 bg-gradient-to-b from-white/10 to-white/5 p-6 backdrop-blur-md shadow-2xl">
              <div className="overflow-hidden rounded-2xl bg-white p-5">
                <Image
                  src="/winner-logo.jpg"
                  alt="Winner Learning Point Logo"
                  width={520}
                  height={220}
                  className="w-full h-auto object-contain"
                  priority
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#181616]/90 p-4">
                <div className="flex items-center gap-3">
                  <Image
                    src="/winner-emblem.jpg"
                    alt="WLP Emblem"
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      H7WC+PRG, Chapai Nawabganj
                    </p>
                    <p className="text-xs text-white/65">
                      সকাল ১০:০০ টা থেকে খোলা • 01717-671579
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#D4A373]/20 px-3 py-1 text-xs font-semibold text-[#D4A373]">
                  4.8 ★
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. STATS / TRUST BAR ================= */}
      <section className="py-16 px-4 bg-white dark:bg-[#0f0f10] transition-colors">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            চাঁপাইনবাবগঞ্জে শিক্ষার্থী ও অভিভাবকদের{" "}
            <span className="text-[#b88652] dark:text-[#D4A373]">আস্থার প্রতীক</span>
          </h2>

          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#F5F5F7] dark:bg-[#1a1a1d] dark:border dark:border-white/10 p-6 text-center transition hover:shadow-md"
                >
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-[#27272c] text-[#D4A373] shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 3 Micro-Trust Badges */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              অভিজ্ঞ শিক্ষকমণ্ডলী
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              নিয়মিত মডেল টেস্ট
            </span>
            <span className="inline-flex items-center gap-2">
              <Award className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              অভিভাবক SMS আপডেট
            </span>
          </div>
        </div>
      </section>

      {/* ================= 3. BENEFITS / WHY US ================= */}
      <section id="benefits" className="py-16 px-4 bg-white dark:bg-[#0f0f10] scroll-mt-20 transition-colors">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              কেন{" "}
              <span className="text-[#b88652] dark:text-[#D4A373]">
                আমাদেরকেই বেছে নিবেন?
              </span>
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400 text-base sm:text-lg font-medium">
              শুধু মুখস্থ নয়, অনুপম আন্তরিকতা ও নিয়মিত মূল্যায়নের মাধ্যমে সেরা ফলাফল নিশ্চিত করাই আমাদের অঙ্গীকার।
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-white/10 bg-[#F5F5F7]/70 dark:bg-[#1a1a1d] p-7 hover:shadow-lg transition"
              >
                <div>
                  <span className="inline-block rounded-full bg-white dark:bg-[#27272c] px-3 py-1 text-xs font-semibold text-[#b88652] dark:text-[#D4A373] shadow-sm">
                    ০{idx + 1}
                  </span>
                  <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6">
                  {item.darkButton ? (
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-[#D4A373] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#111010] hover:bg-slate-800 dark:hover:bg-[#e2b88d] transition"
                    >
                      {item.buttonText}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-[#27272c] px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-white hover:border-slate-900 dark:hover:border-white transition"
                    >
                      {item.buttonText}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#D4A373] px-7 py-3 text-sm sm:text-base font-semibold text-[#111010] hover:bg-[#e2b88d] transition"
            >
              আপনার সন্তানের ব্যাচ নিয়ে কথা বলুন
            </a>
          </div>
        </div>
      </section>

      {/* ================= 4. COACHING PROGRAMS SPLIT ================= */}
      <section id="programs" className="py-16 px-4 bg-white dark:bg-[#0f0f10] scroll-mt-20 transition-colors">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left: Interactive 4 Rows */}
          <div className="lg:col-span-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              আমাদের{" "}
              <span className="text-[#b88652] dark:text-[#D4A373]">
                জনপ্রিয় কোর্স ও ব্যাচসমূহ
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              প্রতিটি শ্রেণির জন্য আলাদা ব্যাচ ও সুপরিকল্পিত রুটিন। নিচের যেকোনো প্রোগ্রামে ক্লিক করে বিস্তারিত দেখুন:
            </p>

            <div className="mt-8 space-y-3">
              {programs.map((prog) => {
                const Icon = prog.icon;
                const isActive = selectedProgram.id === prog.id;
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setSelectedProgram(prog)}
                    className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                      isActive
                        ? "border-slate-900 bg-slate-900 text-white dark:border-[#D4A373] dark:bg-[#222227] shadow-md"
                        : "border-slate-200 dark:border-white/10 bg-[#F5F5F7] dark:bg-[#1a1a1d] text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          isActive
                            ? "bg-[#D4A373] text-[#111010]"
                            : "bg-white dark:bg-[#27272c] text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-semibold text-sm sm:text-base">
                        {prog.title}
                      </span>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-[#D4A373]" : "text-slate-400"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Program Preview Card + Floating Widget */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl bg-[#F5F5F7] dark:bg-[#1a1a1d] p-7 sm:p-9 border border-slate-200 dark:border-white/10">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full bg-[#D4A373]/25 px-3.5 py-1 text-xs font-bold text-[#8c5e2f] dark:text-[#D4A373]">
                  {selectedProgram.badge}
                </span>
                <Image
                  src="/winner-emblem.jpg"
                  alt="WLP Icon"
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover"
                />
              </div>

              <h3 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                {selectedProgram.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {selectedProgram.description}
              </p>

              <ul className="mt-5 space-y-2.5">
                {selectedProgram.highlights.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Floating UI Success Widget */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white dark:bg-[#252529] p-4 shadow-md border border-slate-100 dark:border-white/10">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    নিয়মিত উপস্থিতি ও প্রস্তুতি
                  </p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    90%+ শিক্ষার্থী সন্তুষ্টি
                  </p>
                </div>
                <a
                  href="tel:01717671579"
                  className="rounded-full bg-slate-900 dark:bg-[#D4A373] px-5 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#111010] hover:bg-slate-800 dark:hover:bg-[#e2b88d] transition"
                >
                  ভর্তি তথ্য জানুন
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. DARK ABOUT / AUTHORITY SPLIT ================= */}
      <section id="about" className="py-10 px-4 scroll-mt-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#111010] dark:bg-[#17171a] dark:border dark:border-white/10 text-white p-8 sm:p-12 relative">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#D4A373]/15 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <Image
                src="/winner-emblem.jpg"
                alt="Winner Learning Point Emblem"
                width={180}
                height={180}
                className="h-40 w-40 rounded-2xl object-cover shadow-lg"
              />
              <p className="mt-5 text-sm italic text-[#D4A373]">
                &ldquo;We&apos;ll show you the way to success&rdquo;
              </p>
              <p className="mt-1 text-xs text-white/60">
                H7WC+PRG, Chapai Nawabganj
              </p>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-3 gap-4 border-b border-white/15 pb-6">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-[#D4A373]">
                    4.8 ★
                  </p>
                  <p className="text-xs text-white/70 mt-1">Google Rating</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-white">11+</p>
                  <p className="text-xs text-white/70 mt-1">Google Reviews</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-white">Smart</p>
                  <p className="text-xs text-white/70 mt-1">Attendance & Exam</p>
                </div>
              </div>

              <h2 className="text-2xl sm:text-4xl font-extrabold leading-snug tracking-tight">
                সাফল্যের পথে প্রতিটি শিক্ষার্থীর{" "}
                <span className="text-[#D4A373]">বিশ্বস্ত সঙ্গী</span>
              </h2>

              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Winner Learning Point-এ আমরা প্রতিটি শিক্ষার্থীর মেধা ও দুর্বলতা আলাদাভাবে পর্যবেক্ষণ করি। নিয়মিত ক্লাস, ডিজিটাল উপস্থিতি এবং অভিভাবকদের সাথে সরাসরি যোগাযোগের মাধ্যমে পড়াশোনায় শৃঙ্খলা নিয়ে আসি।
              </p>

              <div className="pt-2">
                <a
                  href="tel:01717671579"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D4A373] px-7 py-3 text-sm sm:text-base font-semibold text-[#111010] hover:bg-[#e2b88d] transition"
                >
                  সরাসরি কথা বলুন
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. TESTIMONIALS / GOOGLE REVIEWS ================= */}
      <section id="reviews" className="py-16 px-4 bg-white dark:bg-[#0f0f10] scroll-mt-20 transition-colors">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 px-4 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              4.8 / 5.0 (11 Google Reviews)
            </span>
            <h2 className="mt-3 text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              শিক্ষার্থী ও অভিভাবকদের{" "}
              <span className="text-[#b88652] dark:text-[#D4A373]">মতামত ও রিভিউ</span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-slate-200 dark:border-white/10 bg-[#F5F5F7]/60 dark:bg-[#1a1a1d] p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="text-4xl font-serif leading-none text-[#D4A373]">
                    &ldquo;
                  </span>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rev.quote}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-slate-200/80 dark:border-white/10">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 dark:bg-[#27272c] text-xs font-bold text-[#D4A373]">
                    WLP
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {rev.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rev.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 7. WARM GRADIENT CTA BANNER ================= */}
      <section className="px-4 py-8">
        <div className="mx-auto max-w-6xl rounded-3xl bg-gradient-to-r from-[#D4A373] via-[#dfba93] to-[#f4e5d3] p-8 sm:p-12 text-center shadow-sm">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#111010] tracking-tight">
            নতুন ব্যাচে ভর্তি বা তথ্যের জন্য প্রস্তুত?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#111010]/80 max-w-xl mx-auto">
            আজই কল করুন অথবা সরাসরি আমাদের চাঁপাইনবাবগঞ্জ অফিসে এসে শিক্ষক ও পরিবেশ দেখে যান।
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <a
              href="tel:01717671579"
              className="inline-flex items-center gap-2 rounded-full bg-[#111010] px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-slate-800 transition"
            >
              কল করুন: 01717-671579
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm sm:text-base font-semibold text-slate-900 hover:bg-slate-100 transition"
            >
              ফেসবুক পেজ দেখুন
            </a>
          </div>
        </div>
      </section>

      {/* ================= 8. CONTACT & FOOTER ================= */}
      <footer
        id="contact"
        className="mt-8 bg-[#F5F5F7] dark:bg-[#161618] pt-14 pb-8 px-4 scroll-mt-20 transition-colors"
      >
        <div className="mx-auto max-w-6xl">
          {/* Top Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-slate-200 dark:border-white/10 pb-8">
            <div className="bg-white rounded-2xl px-4 py-2.5 shadow-sm">
              <Image
                src="/winner-logo.jpg"
                alt="Winner Learning Point"
                width={200}
                height={70}
                className="h-12 w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#222227] border border-slate-300 dark:border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-white hover:border-slate-900 dark:hover:border-white transition"
              >
                <MapPin className="h-4 w-4 text-[#b88652] dark:text-[#D4A373]" />
                গুগল ম্যাপ লোকেশন
              </a>
              <a
                href="tel:01717671579"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A373] px-5 py-2.5 text-sm font-semibold text-[#111010] hover:bg-[#e2b88d] transition"
              >
                <Phone className="h-4 w-4" />
                01717-671579
              </a>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-10">
            <div className="md:col-span-5 rounded-2xl bg-white dark:bg-[#1e1e22] p-6 border border-slate-200 dark:border-white/10 flex items-center gap-4">
              <Image
                src="/winner-emblem.jpg"
                alt="Winner Learning Point"
                width={72}
                height={72}
                className="h-16 w-16 rounded-xl object-cover shrink-0"
              />
              <div className="space-y-1 text-sm">
                <p className="font-bold text-slate-900 dark:text-white text-base">
                  Winner Learning Point
                </p>
                <p className="text-slate-600 dark:text-slate-400">
                  H7WC+PRG, Chapai Nawabganj
                </p>
                <p className="text-slate-600 dark:text-slate-400">
                  সকাল ১০:০০ টা থেকে খোলা
                </p>
                <p className="font-semibold text-slate-900 dark:text-white">
                  01717-671579
                </p>
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="font-bold text-slate-900 dark:text-white mb-3">
                  Quick Links
                </p>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li><a href="#" className="hover:text-slate-900 dark:hover:text-white">Home</a></li>
                  <li><a href="#benefits" className="hover:text-slate-900 dark:hover:text-white">বৈশিষ্ট্য</a></li>
                  <li><a href="#programs" className="hover:text-slate-900 dark:hover:text-white">কোর্স ও ব্যাচ</a></li>
                  <li><a href="#reviews" className="hover:text-slate-900 dark:hover:text-white">রিভিউ</a></li>
                </ul>
              </div>

              <div>
                <p className="font-bold text-slate-900 dark:text-white mb-3">
                  Programs
                </p>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li><a href="#programs" className="hover:text-slate-900 dark:hover:text-white">জুনিয়র (৬–৮)</a></li>
                  <li><a href="#programs" className="hover:text-slate-900 dark:hover:text-white">এসএসসি (SSC)</a></li>
                  <li><a href="#programs" className="hover:text-slate-900 dark:hover:text-white">এইচএসসি (HSC)</a></li>
                  <li><a href="#programs" className="hover:text-slate-900 dark:hover:text-white">মডেল টেস্ট</a></li>
                </ul>
              </div>

              <div>
                <p className="font-bold text-slate-900 dark:text-white mb-3">
                  Connect
                </p>
                <ul className="space-y-2 text-slate-600 dark:text-slate-400">
                  <li>
                    <a
                      href={FACEBOOK_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-slate-900 dark:hover:text-white"
                    >
                      Facebook Page
                    </a>
                  </li>
                  <li>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-slate-900 dark:hover:text-white"
                    >
                      Google Maps
                    </a>
                  </li>
                  <li>
                    <a href="tel:01717671579" className="hover:text-slate-900 dark:hover:text-white">
                      Call: 01717-671579
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="border-t border-slate-200 dark:border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Winner Learning Point — Chapai Nawabganj.</p>
            <p>All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
