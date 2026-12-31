"use client";

import { useEffect } from "react";
import { useLanguage, type Language } from "@/components/LanguageContext";

interface VadiRulesDialogProps {
  open: boolean;
  onClose: () => void;
}

const uiTranslations: Record<
  Language,
  {
    badge: string;
    title: string;
    subtitle: string;
    close: string;
    understand: string;
  }
> = {
  en: {
    badge: "Rules & Regulations",
    title: "Kumkum Vadi Booking Rules",
    subtitle: "Kumkum Residency — Essential Information & Guidelines",
    close: "Close",
    understand: "I Understand",
  },
  hi: {
    badge: "नियम एवं शर्तें",
    title: "कुमकुम वाडी बुकिंग के नियम",
    subtitle: "कुमकुम रेजीडेंसी — आवश्यक जानकारी और दिशानिर्देश",
    close: "बंद करें",
    understand: "समझ गया",
  },
  gu: {
    badge: "નીતિ નિયમો",
    title: "કુમકુમ વાડી બુકિંગ માટે નીતિ નિયમો",
    subtitle:
      "કુમકુમ રેસીડેન્સીની વાડી બુકિંગ કરાવવા માટે જરૂરી જાણકારી અને નીતિ નિયમો",
    close: "બંધ કરો",
    understand: "સમજાયું",
  },
};

const requiredDetails = [
  "પ્રસંગ ની તારીખ",
  "વાડી મેળવવાનો સમય",
  "વાડી સોંપવાનો સમય",
  "પ્રોગ્રામ ની વિગત",
  "પૂરું નામ",
  "એડ્રેસ",
  "ફોન નંબર",
];

const rulesList = [
  "બુકિંગ પેટે ડિપોઝિટની રકમ જમા કરાવ્યા વગર વાડી બુક થશે નહીં.",
  "વાડી બુકિંગ નહીં કરાવેલ હોય જેથી બે પ્રસંગ ભેગા થાય તેમાં અમારી કોઈ જવાબદારી રહેશે નહીં.",
  "વાડી જે સ્થિતિ માં હશે તે સ્થિતિ માં જ મળશે.",
  "મંડપ, ટેબલ, ખુરશી, સમયાણા, વાસણ, વગેરે કોઈપણ વસ્તુ આપણી પાસે નથી.",
  "નળ, લાઇટ, ગટર કે અન્ય કોઈ તોડફોડ કે નુકશાની વાડી રાખનારે ભરપાઈ કરવાની રહેશે.",
  "શોર્ટસર્કિટ. આગ. ચોરી. વગેરે તમામ અકસ્માતો ની સંપૂર્ણ જવાબદારી વાડી ભાડે રાખનાર ની રહેશે.",
  "સોસાયટીની અંદર ફટાકડા ફોડવાની સખત મનાઈ છે. જો તેવું ધ્યાન માં આવશે તો ₹. 1100/- દંડ થશે.",
  "વરઘોડા વખતે. સોસાયટી માં કચરો થશે તો તેનો સફાઈ ચાર્જ. ₹ 500 અલગથી લેવામાં આવશે.",
  "પ્રસંગ વખતે મહેમાનો ની ગાડી કોઈને નડતરરૂપ થયાની ફરિયાદો આવશે તો તેનો દંડ પ્રસંગ કરનાર પાસે થી એક ગાડીના ₹ 500 પ્રમાણે વસૂલવામાં આવશે.",
  "DJ ગરબાના સાઉન્ડ માટે જરૂરી પોલીસ પરમિશન પ્રસંગ કરનારે મેળવવાની રહેશે.",
  "કાનુંની રીતે પ્રતિબંધિત કોઈપણ કામકાજ વાડીમાં કરવા નહીં અન્યથા પોલીસ કાર્યવાહી કરવામાં આવશે.",
];

export function VadiRulesContent() {
  return (
    <div className="space-y-4 text-sm text-slate-800">
      {/* Required Details */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <h3 className="mb-2 font-bold text-slate-900">
          બુકિંગ માટે જરૂરી વિગતો:
        </h3>
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {requiredDetails.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-xs font-medium text-slate-700"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-2.5 text-xs font-semibold text-emerald-800">
          આ ઉપર પ્રમાણે બધી વિગત. અને ડિપોઝિટની રકમ આપશો ત્યારે જ વાડી બુકિંગ થશે.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-rose-800">
          જે પ્રસંગ માટે વાડી બુક કરેલ છે તે પ્રસંગ સિવાય અન્ય કોઈ પ્રવૃત્તિ અથવા કાર્યક્રમ હોવાનું કમિટીના ધ્યાને આવશે તો તાત્કાલિક બુકિંગ રદ કરી અને વાડી ખાલી કરવા ફરજ પાડવામાં આવશે જેની ખાસ નોંધ લેવી.
        </p>
        <p className="mt-2 text-xs font-bold leading-relaxed text-rose-900">
          *પારિવારિક પ્રસંગો સિવાય અન્ય કોઈ કામકાજ જેવા કે ચૂંટણી સભા અન્ય કોઈ મીટીંગ કથા સપ્તાહ વગેરેના બુકિંગ માટે કમિટીને મળ્યા પછી જ વાડી બુક કરવાની રહેશે અન્યથા બુકિંગ માન્ય ગણાશે નહીં જેનું ખાસ ધ્યાન રાખવું*
        </p>
      </div>

      {/* Rates */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
          <div className="text-base font-bold text-emerald-800">
            Rs. 3,500/-
          </div>
          <div className="mt-0.5 text-xs font-medium text-emerald-700">
            વાડી ભાડુ (અડધો દિવસ)
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
          <div className="text-base font-bold text-emerald-800">
            Rs. 5,000/-
          </div>
          <div className="mt-0.5 text-xs font-medium text-emerald-700">
            વાડી ભાડું (આખો દિવસ)
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-center">
          <div className="text-base font-bold text-sky-800">Rs. 600/-</div>
          <div className="mt-0.5 text-xs font-medium text-sky-700">
            વાડી સફાઈ ચાર્જ (એકવખત)
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
          <div className="text-base font-bold text-amber-800">Rs. 15/-</div>
          <div className="mt-0.5 text-xs font-medium text-amber-700">
            યુનિટના ભાવથી લાઈટ બિલ (વપરાશ પ્રમાણે)
          </div>
        </div>
      </div>

      {/* Special Notes */}
      <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950">
        <p className="font-bold text-amber-900">ખાસ નોંધ:</p>
        <p>
          • <strong>Rs. 5,000/-</strong> બુકિંગ વખતે એડવાન્સ ડિપોઝિટ આપવાના
          રહેશે (વધારે દિવસનું બુકિંગ હોય તો તે પ્રમાણે વધારે ડિપોઝિટ આપવાની
          રહેશે).
        </p>
        <p>
          • ડિપોઝિટ જમા કરાવ્યા વગર અને ફોન કરીને કરાવેલ વાડી બુકિંગ માન્ય
          ગણાશે નહીં.
        </p>
        <p>
          • ફક્ત કુમકુમના રહેવાસી માટે જમણવાર નહિ હોય તેવા બેસણું /
          શ્રધાંજલિ માટે વાડી <strong>ફ્રી</strong> રાખેલ છે, પરંતુ બુકિંગ
          કરાવવું ફરજિયાત છે.
        </p>
      </div>

      {/* Rules List */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5">
        <h3 className="mb-2 font-bold text-slate-900">ખાસ ધ્યાનમાં રાખો-</h3>
        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
          {rulesList.map((rule, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-0.5 font-bold text-emerald-700">@</span>
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Contact Persons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <p className="font-bold text-slate-900">વાડી બુકિંગ માટે:</p>
          <p className="mt-1 font-semibold text-emerald-800">
            કેતન ભાઈ સાવલિયા
          </p>
          <p className="text-slate-600">381 કુમકુમ રેસીડેન્સી</p>
          <p className="mt-1 font-medium text-slate-800">
            9825600041 / 8000800037
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            (બુકિંગ અને નાણાંકીય લેતીદેતી ફક્ત કેતન ભાઈ સાવલિયા સાથે જ કરવાની
            રહેશે)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <p className="font-bold text-slate-900">
            વાડીની ચાવી લેવા અને વાડી સોંપવા તેમજ અન્ય જાણકારી માટે:
          </p>
          <p className="mt-1 font-semibold text-emerald-800">
            જેન્તીભાઇ ગજેરા
          </p>
          <p className="text-slate-600">528 કુમકુમ રેસીડેન્સી</p>
          <p className="mt-1 font-medium text-slate-800">M - 98794 88868</p>
          <p className="mt-1 text-[11px] text-slate-500">
            (ચાવી લેવી અને વાડીની સોંપણી ફક્ત જેન્તીભાઈ ગજેરા સાથે જ કરવાની
            રહેશે)
          </p>
        </div>
      </div>

      {/* Final Note */}
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-semibold text-rose-900">
        અગત્યની નોંધ: દરેક નીતિ નિયમો અને ગેરસમજ કે ભૂલ ચૂક માટે કુમકુમ
        કમિટી નો નિર્ણય જ આખરી રહેશે.
      </div>
    </div>
  );
}

export default function VadiRulesDialog({ open, onClose }: VadiRulesDialogProps) {
  const { lang } = useLanguage();
  const t = uiTranslations[lang];

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vadi-rules-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-emerald-700 to-teal-700 px-5 py-4 text-white">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
              {t.badge}
            </span>
            <h2
              id="vadi-rules-dialog-title"
              className="mt-1 text-lg font-bold leading-snug"
            >
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-emerald-100">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm text-slate-800">
          {/* Required Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <h3 className="mb-2 font-bold text-slate-900">
              બુકિંગ માટે જરૂરી વિગતો:
            </h3>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {requiredDetails.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-slate-700"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-xs font-semibold text-emerald-800">
              આ ઉપર પ્રમાણે બધી વિગત. અને ડિપોઝિટની રકમ આપશો ત્યારે જ વાડી બુકિંગ થશે.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-rose-800">
              જે પ્રસંગ માટે વાડી બુક કરેલ છે તે પ્રસંગ સિવાય અન્ય કોઈ પ્રવૃત્તિ અથવા કાર્યક્રમ હોવાનું કમિટીના ધ્યાને આવશે તો તાત્કાલિક બુકિંગ રદ કરી અને વાડી ખાલી કરવા ફરજ પાડવામાં આવશે જેની ખાસ નોંધ લેવી.
            </p>
            <p className="mt-2 text-xs font-bold leading-relaxed text-rose-900">
              *પારિવારિક પ્રસંગો સિવાય અન્ય કોઈ કામકાજ જેવા કે ચૂંટણી સભા અન્ય કોઈ મીટીંગ કથા સપ્તાહ વગેરેના બુકિંગ માટે કમિટીને મળ્યા પછી જ વાડી બુક કરવાની રહેશે અન્યથા બુકિંગ માન્ય ગણાશે નહીં જેનું ખાસ ધ્યાન રાખવું*
            </p>
          </div>

          {/* Rates */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
              <div className="text-base font-bold text-emerald-800">
                Rs. 3,500/-
              </div>
              <div className="mt-0.5 text-xs font-medium text-emerald-700">
                વાડી ભાડુ (અડધો દિવસ)
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center">
              <div className="text-base font-bold text-emerald-800">
                Rs. 5,000/-
              </div>
              <div className="mt-0.5 text-xs font-medium text-emerald-700">
                વાડી ભાડું (આખો દિવસ)
              </div>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-center">
              <div className="text-base font-bold text-sky-800">Rs. 600/-</div>
              <div className="mt-0.5 text-xs font-medium text-sky-700">
                વાડી સફાઈ ચાર્જ (એકવખત)
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center">
              <div className="text-base font-bold text-amber-800">Rs. 15/-</div>
              <div className="mt-0.5 text-xs font-medium text-amber-700">
                યુનિટના ભાવથી લાઈટ બિલ (વપરાશ પ્રમાણે)
              </div>
            </div>
          </div>

          {/* Special Notes */}
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950">
            <p className="font-bold text-amber-900">ખાસ નોંધ:</p>
            <p>
              • <strong>Rs. 5,000/-</strong> બુકિંગ વખતે એડવાન્સ ડિપોઝિટ આપવાના
              રહેશે (વધારે દિવસનું બુકિંગ હોય તો તે પ્રમાણે વધારે ડિપોઝિટ આપવાની
              રહેશે).
            </p>
            <p>
              • ડિપોઝિટ જમા કરાવ્યા વગર અને ફોન કરીને કરાવેલ વાડી બુકિંગ માન્ય
              ગણાશે નહીં.
            </p>
            <p>
              • ફક્ત કુમકુમના રહેવાસી માટે જમણવાર નહિ હોય તેવા બેસણું /
              શ્રધાંજલિ માટે વાડી <strong>ફ્રી</strong> રાખેલ છે, પરંતુ બુકિંગ
              કરાવવું ફરજિયાત છે.
            </p>
          </div>

          {/* Rules List */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <h3 className="mb-2 font-bold text-slate-900">ખાસ ધ્યાનમાં રાખો-</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
              {rulesList.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5 font-bold text-emerald-700">@</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Persons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <p className="font-bold text-slate-900">વાડી બુકિંગ માટે:</p>
              <p className="mt-1 font-semibold text-emerald-800">
                કેતન ભાઈ સાવલિયા
              </p>
              <p className="text-slate-600">381 કુમકુમ રેસીડેન્સી</p>
              <p className="mt-1 font-medium text-slate-800">
                9825600041 / 8000800037
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                (બુકિંગ અને નાણાંકીય લેતીદેતી ફક્ત કેતન ભાઈ સાવલિયા સાથે જ કરવાની
                રહેશે)
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <p className="font-bold text-slate-900">
                વાડીની ચાવી લેવા અને વાડી સોંપવા તેમજ અન્ય જાણકારી માટે:
              </p>
              <p className="mt-1 font-semibold text-emerald-800">
                જેન્તીભાઇ ગજેરા
              </p>
              <p className="text-slate-600">528 કુમકુમ રેસીડેન્સી</p>
              <p className="mt-1 font-medium text-slate-800">M - 98794 88868</p>
              <p className="mt-1 text-[11px] text-slate-500">
                (ચાવી લેવી અને વાડીની સોંપણી ફક્ત જેન્તીભાઈ ગજેરા સાથે જ કરવાની
                રહેશે)
              </p>
            </div>
          </div>

          {/* Final Note */}
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-semibold text-rose-900">
            અગત્યની નોંધ: દરેક નીતિ નિયમો અને ગેરસમજ કે ભૂલ ચૂક માટે કુમકુમ
            કમિટી નો નિર્ણય જ આખરી રહેશે.
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            {t.understand}
          </button>
        </div>
      </div>
    </div>
  );
}
