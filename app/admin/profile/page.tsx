"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/store/api/auth.api";
import { useLanguage } from "@/components/LanguageContext";

export default function AdminProfilePage() {
  const { lang } = useLanguage();
  const { data: profileRes, isLoading } = useGetProfileQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  const user = profileRes?.user as
    | {
        id?: number;
        name?: string;
        email?: string;
        mobile?: string | null;
        profile_image?: string | null;
        roleName?: string;
      }
    | undefined;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [profileImage, setProfileImage] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setMobile(user.mobile || "");
      setProfileImage(user.profile_image || "");
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error(
        lang === "hi"
          ? "नाम और ईमेल आवश्यक हैं"
          : lang === "gu"
            ? "નામ અને ઇમેઇલ જરૂરી છે"
            : "Name and email are required"
      );
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim() || null,
        profile_image: profileImage.trim() || null,
      }).unwrap();
      toast.success(
        lang === "hi"
          ? "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई"
          : lang === "gu"
            ? "પ્રોફાઇલ સફળતાપૂર્વક અપડેટ થઈ"
            : "Profile updated successfully"
      );
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        lang === "hi"
          ? "प्रोफ़ाइल अपडेट करने में विफल"
          : lang === "gu"
            ? "પ્રોફાઇલ અપડેટ કરવામાં નિષ્ફળ"
            : "Failed to update profile";
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="px-4 py-8 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          {lang === "hi" ? "मेरी प्रोफ़ाइल" : lang === "gu" ? "મારી પ્રોફાઇલ" : "My Profile"}
        </h1>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-200 pb-5">
          {profileImage ? (
            <img
              src={profileImage}
              alt={name || "Profile"}
              className="h-16 w-16 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-800">
              {(name || user?.email || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-lg font-bold text-slate-900">
              {name || "User"}
            </p>
            <p className="text-sm text-slate-500">{email}</p>
            {user?.roleName && (
              <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-emerald-700">
                {user.roleName}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "नाम" : lang === "gu" ? "નામ" : "Name"} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "ईमेल" : lang === "gu" ? "ઇમેઇલ" : "Email"} *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "मोबाइल नंबर" : lang === "gu" ? "મોબાઇલ નંબર" : "Mobile No"}
            </label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "प्रोफ़ाइल इमेज URL" : lang === "gu" ? "પ્રોફાઇલ ઇમેજ URL" : "Profile Image URL"}
            </label>
            <input
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isUpdating}
              className="cursor-pointer rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {isUpdating
                ? lang === "hi"
                  ? "सहेजा जा रहा है..."
                  : lang === "gu"
                    ? "સાચવી રહ્યું છે..."
                    : "Saving..."
                : lang === "hi"
                  ? "प्रोफ़ाइल अपडेट करें"
                  : lang === "gu"
                    ? "પ્રોફાઇલ અપડેટ કરો"
                    : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
