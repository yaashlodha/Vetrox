import { useState, useEffect } from "react";
import Navbar from "@/src/components/Navbar";
import Hero from "@/src/components/sections/Hero";
import Intro from "@/src/components/sections/Intro";
import VisionMission from "@/src/components/sections/VisionMission";
import Process from "@/src/components/sections/Process";
import Solution from "@/src/components/sections/Solution";
import Leadership from "@/src/components/sections/Leadership";
import Contact from "@/src/components/sections/Contact";
import Footer from "@/src/components/sections/Footer";
import LegalModal, { type LegalTab } from "@/src/components/LegalModal";

export default function LandingPage() {
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === "#privacy") setLegalTab("privacy");
      else if (window.location.hash === "#terms") setLegalTab("terms");
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const handleCloseLegal = () => {
    setLegalTab(null);
    if (window.location.hash === "#privacy" || window.location.hash === "#terms") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };

  return (
    <main className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary">
      <Navbar />
      <Hero />
      <div id="intro"><Intro /></div>
      <div id="vision"><VisionMission /></div>
      <Process />
      <Solution />
      <div id="leadership"><Leadership /></div>
      <Contact onOpenLegal={setLegalTab} />
      <Footer onOpenLegal={setLegalTab} />
      <LegalModal
        activeTab={legalTab}
        onTabChange={setLegalTab}
        onClose={handleCloseLegal}
      />
    </main>
  );
}
