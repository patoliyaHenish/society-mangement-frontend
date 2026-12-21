import Navbar from "@/components/Navbar";
import CommitteeMembers from "@/components/CommitteeMembers";
import ActionButtons from "@/components/ActionButtons";
import SocietyDirectory from "@/components/SocietyDirectory";
import AdvertisementBox from "@/components/AdvertisementBox";
import ShareButton from "@/components/ShareButton";
import WelcomeNoticeDialog, {
  GeneralNoticeBanner,
} from "@/components/WelcomeNoticeDialog";
import { LanguageProvider } from "@/components/LanguageContext";
import AuthRedirect from "@/components/AuthRedirect";

export default async function SocietyPage({
  params,
}: {
  params: Promise<{ society: string }>;
}) {
  await params;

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
          <AdvertisementBox />
        </main>
        <WelcomeNoticeDialog />
        <ShareButton />
      </div>
    </LanguageProvider>
  );
}
