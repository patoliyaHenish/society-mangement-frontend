import Navbar from "@/components/Navbar";
import CommitteeMembers from "@/components/CommitteeMembers";
import ActionButtons from "@/components/ActionButtons";
import SocietyDirectory from "@/components/SocietyDirectory";
import ShareButton from "@/components/ShareButton";
import WelcomeNoticeDialog, {
  GeneralNoticeBanner,
} from "@/components/WelcomeNoticeDialog";
import { LanguageProvider } from "@/components/LanguageContext";
import AuthRedirect from "@/components/AuthRedirect";

export default function SocietyPage() {

  return (
    <LanguageProvider>
      <AuthRedirect />
      <div className="min-h-screen bg-white text-slate-900">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <CommitteeMembers />
          <ActionButtons />
          <div className="mt-5">
            <GeneralNoticeBanner />
          </div>
          <SocietyDirectory />
        </main>
        <footer className="border-t border-slate-200 bg-slate-50 py-4 text-center text-xs font-semibold text-slate-500">
          Powered by Society360
        </footer>
        <WelcomeNoticeDialog />
        <ShareButton />
      </div>
    </LanguageProvider>
  );
}
