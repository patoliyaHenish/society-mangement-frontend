"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageContext";

interface SocietyPollDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function SocietyPollDialog({
  open,
  onClose,
}: SocietyPollDialogProps) {
  const { lang } = useLanguage();
  const [pollMobile, setPollMobile] = useState("");
  const [pollVerified, setPollVerified] = useState(false);
  const [pollOption, setPollOption] = useState("");
  const [pollMessage, setPollMessage] = useState("");
  const [pollImages, setPollImages] = useState<string[]>([]);
  const [pollSubmitted, setPollSubmitted] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setPollMobile("");
    setPollVerified(false);
    setPollOption("");
    setPollMessage("");
    setPollImages([]);
    setPollSubmitted(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            {lang === "hi"
              ? "सोसायटी पोल"
              : lang === "gu"
                ? "સોસાયટી પોલ"
                : "Society Poll"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        {pollSubmitted ? (
          <div className="space-y-4 py-4 text-center">
            <p className="text-sm font-semibold text-emerald-700">
              {lang === "hi"
                ? "आपका वोट सफलतापूर्वक दर्ज किया गया!"
                : lang === "gu"
                  ? "તમારો મત સફળતાપૂર્વક નોંધાયો છે!"
                  : "Your poll response has been submitted!"}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {lang === "hi" ? "बंद करें" : lang === "gu" ? "બંધ કરો" : "Close"}
            </button>
          </div>
        ) : !pollVerified ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pollMobile.trim().length >= 10) {
                setPollVerified(true);
              }
            }}
            className="space-y-3"
          >
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "hi"
                ? "पंजीकृत मोबाइल नंबर दर्ज करें *"
                : lang === "gu"
                  ? "રજિસ્ટર્ડ મોબાઇલ નંબર દાખલ કરો *"
                  : "Enter Registered Mobile Number *"}
            </label>
            <input
              type="tel"
              required
              minLength={10}
              value={pollMobile}
              onChange={(e) => setPollMobile(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:bg-white"
            />
            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-violet-600 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              {lang === "hi" ? "आगे बढ़ें" : lang === "gu" ? "આગળ વધો" : "Continue"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPollSubmitted(true);
            }}
            className="space-y-4"
          >
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "1. विकल्प चुनें:"
                  : lang === "gu"
                    ? "1. વિકલ્પ પસંદ કરો:"
                    : "1. Select an Option:"}
              </p>
              <div className="space-y-1.5">
                {[
                  "Solar Rooftop Installation",
                  "CCTV Camera Upgrade",
                  "Garden & Seating Renovation",
                  "EV Charging Station",
                ].map((opt) => (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-violet-50"
                  >
                    <input
                      type="radio"
                      name="pollOption"
                      value={opt}
                      checked={pollOption === opt}
                      onChange={(e) => setPollOption(e.target.value)}
                      className="text-violet-600"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "2. कस्टम संदेश:"
                  : lang === "gu"
                    ? "2. કસ્ટમ સંદેશ:"
                    : "2. Custom Text Message:"}
              </label>
              <textarea
                rows={3}
                value={pollMessage}
                onChange={(e) => setPollMessage(e.target.value)}
                placeholder="Write your suggestion..."
                className="mt-1 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {lang === "hi"
                  ? "3. छवि अपलोड करें:"
                  : lang === "gu"
                    ? "3. છબી અપલોડ કરો:"
                    : "3. Upload Images:"}
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  setPollImages(files.map((f) => URL.createObjectURL(f)));
                }}
                className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-violet-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-700 hover:file:bg-violet-100"
              />
              {pollImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {pollImages.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Upload ${i + 1}`}
                      className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-violet-600 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              {lang === "hi" ? "सबमिट करें" : lang === "gu" ? "સબમિટ કરો" : "Submit Poll"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
