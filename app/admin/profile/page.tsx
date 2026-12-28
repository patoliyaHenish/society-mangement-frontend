"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/store/api/auth.api";
import { useLanguage } from "@/components/LanguageContext";

const compressImage = (file: File, maxSize = 800, quality = 0.75): Promise<File> =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });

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
        profileImage?: string | null;
        roleName?: string;
      }
    | undefined;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const hasChanges =
    name.trim() !== (user?.name || "").trim() || !!profileFile;

  const handleCancelChanges = () => {
    setName(user?.name || "");
    setProfileFile(null);
    setPreviewUrl(null);
  };

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setMobile(user.mobile || "");
      setProfileImage(user.profile_image || user.profileImage || "");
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
      let payload: FormData | { name: string; email: string; mobile: string | null; profile_image?: string | null };
      if (profileFile) {
        const compressed = await compressImage(profileFile);
        const fd = new FormData();
        fd.append("name", name.trim());
        fd.append("email", email.trim());
        if (mobile.trim()) fd.append("mobile", mobile.trim());
        fd.append("profile_image", compressed);
        payload = fd;
      } else {
        payload = {
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim() || null,
        };
      }
      await updateProfile(payload).unwrap();
      setProfileFile(null);
      setPreviewUrl(null);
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
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          {lang === "hi" ? "मेरी प्रोफ़ाइल" : lang === "gu" ? "મારી પ્રોફાઇલ" : "My Profile"}
        </h1>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6">

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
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
              disabled
              value={email}
              className="mt-1 w-full cursor-not-allowed rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "मोबाइल नंबर" : lang === "gu" ? "મોબાઇલ નંબર" : "Mobile No"}
            </label>
            <input
              type="text"
              disabled
              value={mobile}
              className="mt-1 w-full cursor-not-allowed rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi" ? "प्रोफ़ाइल इमेज" : lang === "gu" ? "પ્રોફાઇલ ઇમેજ" : "Profile Image"}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setProfileFile(file);
                if (file) {
                  setPreviewUrl(URL.createObjectURL(file));
                } else {
                  setPreviewUrl(null);
                }
              }}
              className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
            />
            {(previewUrl || profileImage || user?.profile_image || user?.profileImage) && (
              <div className="mt-3 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                {(profileImage || user?.profile_image || user?.profileImage) && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {lang === "hi"
                        ? "सहेजी गई छवि"
                        : lang === "gu"
                          ? "સાચવેલ છબી"
                          : "Stored Image"}
                    </span>
                    <img
                      src={profileImage || user?.profile_image || user?.profileImage || ""}
                      alt="Stored profile"
                      className="h-14 w-14 rounded-full border border-slate-200 object-cover"
                    />
                  </div>
                )}
                {previewUrl && (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {lang === "hi"
                        ? "नई अपलोड पूर्वावलोकन"
                        : lang === "gu"
                          ? "નવી અપલોડ પૂર્વાવલોકન"
                          : "New Upload Preview"}
                    </span>
                    <img
                      src={previewUrl}
                      alt="New upload preview"
                      className="h-14 w-14 rounded-full border-2 border-emerald-500 object-cover"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            {hasChanges && (
              <button
                type="button"
                onClick={handleCancelChanges}
                className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {lang === "hi" ? "रद्द करें" : lang === "gu" ? "રદ કરો" : "Cancel"}
              </button>
            )}
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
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
    </div>
  );
}
