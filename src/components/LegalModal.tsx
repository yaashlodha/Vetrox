import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

export type LegalTab = "privacy" | "terms";

interface LegalModalProps {
  activeTab: LegalTab | null;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export default function LegalModal({ activeTab, onTabChange, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeTab) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeTab, onClose]);

  return (
    <AnimatePresence>
      {activeTab && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-primary/10 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onTabChange("privacy")}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
                    activeTab === "privacy"
                      ? "bg-primary text-white"
                      : "text-foreground/60 hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => onTabChange("terms")}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-colors ${
                    activeTab === "terms"
                      ? "bg-primary text-white"
                      : "text-foreground/60 hover:bg-primary/5 hover:text-primary"
                  }`}
                >
                  Terms of Use
                </button>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                className="p-2 rounded-full text-foreground/60 hover:bg-gray-100 hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-6 text-sm text-foreground/75 space-y-4 leading-relaxed">
              <h2 id="legal-modal-title" className="text-xl font-heading font-bold text-primary">
                {activeTab === "privacy" ? "Privacy Policy" : "Terms of Use"}
              </h2>
              <p className="text-xs text-foreground/45">Last updated: December 29, 2026</p>

              {activeTab === "privacy" ? (
                <>
                  <p>
                    Vetrox Private Limited (&ldquo;Vetrox&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;) respects your privacy. This policy explains what information we collect through www.vetrox.co.in and how we use it.
                  </p>
                  <h3 className="font-bold text-foreground">1. Information We Collect</h3>
                  <p>
                    When you submit our contact form, we collect your name, company name, phone number, email address, and requirement message. We also use Vercel Analytics to collect privacy-friendly, aggregated website usage metrics (no third-party advertising cookies).
                  </p>
                  <h3 className="font-bold text-foreground">2. How We Use Your Information</h3>
                  <p>
                    We use submitted contact details solely to respond to your inquiry, evaluate business partnerships or bulk cullet requirements, and protect our service from spam or abuse. We do not sell or rent your personal information.
                  </p>
                  <h3 className="font-bold text-foreground">3. Retention &amp; Your Rights</h3>
                  <p>
                    Inquiry emails are retained only as long as needed for business communication and legal compliance. To request access, correction, or deletion of your information, email{" "}
                    <a href="mailto:info@vetrox.co.in" className="text-primary font-semibold underline">
                      info@vetrox.co.in
                    </a>
                    .
                  </p>
                </>
              ) : (
                <>
                  <p>
                    By accessing www.vetrox.co.in, you agree to these Terms of Use operated by Vetrox Private Limited, headquartered at 6/52, Diwana Rama Road, Chennai, Tamil Nadu, India.
                  </p>
                  <h3 className="font-bold text-foreground">1. Informational Content</h3>
                  <p>
                    Content on this website, including environmental impact metrics and process overviews, is provided for general informational purposes. Actual cullet specifications, pricing, logistics, and CO&#8322; savings depend on written agreements and operating conditions.
                  </p>
                  <h3 className="font-bold text-foreground">2. Acceptable Use</h3>
                  <p>
                    You agree not to submit false, unlawful, or automated spam inquiries through our contact form or attempt to disrupt the availability or security of this site.
                  </p>
                  <h3 className="font-bold text-foreground">3. Intellectual Property</h3>
                  <p>
                    All Vetrox branding, logos, copy, and visual assets are the property of Vetrox Private Limited unless otherwise stated and may not be reproduced without permission.
                  </p>
                  <h3 className="font-bold text-foreground">4. Contact</h3>
                  <p>
                    Questions about these terms may be sent to{" "}
                    <a href="mailto:info@vetrox.co.in" className="text-primary font-semibold underline">
                      info@vetrox.co.in
                    </a>
                    .
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
