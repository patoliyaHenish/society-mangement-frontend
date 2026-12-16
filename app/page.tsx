import Navbar from "@/components/Navbar";
import CommitteeMembers from "@/components/CommitteeMembers";
import ActionButtons from "@/components/ActionButtons";
import SocietyDirectory from "@/components/SocietyDirectory";
import WelcomeNoticeDialog from "@/components/WelcomeNoticeDialog";
import { LanguageProvider } from "@/components/LanguageContext";

export default function Home() {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <CommitteeMembers />
          <ActionButtons />
          <SocietyDirectory />
        </main>
        <WelcomeNoticeDialog />
      </div>
    </LanguageProvider>
  );
}
