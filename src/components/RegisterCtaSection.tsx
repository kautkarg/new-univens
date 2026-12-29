import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { BriefSubmissionRecord } from "./CxoBriefSelector";
import { OpportunitiesStepForm } from "./OpportunitiesStepForm";

const STORAGE_KEY = "univens_cxo_brief_latest";

export const RegisterCtaSection: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [savedRecord, setSavedRecord] = useState<BriefSubmissionRecord | null>(
    null
  );

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing) as BriefSubmissionRecord;
        if (parsed && parsed.mode === "opportunities" && parsed.email) {
          setSavedRecord(parsed);
        }
      }
    } catch {
      // Ignore storage read issues
    }
  }, []);

  return (
    <section
      id="contact"
      className="relative flex min-h-[100dvh] flex-col justify-center overflow-x-clip bg-white pt-[calc(var(--navbar-height,56px)+1.5rem)] pb-6 sm:pt-[calc(var(--navbar-height,72px)+2rem)] sm:pb-8"
    >
      {/* Seamless lower horizon uniting the floating CTA banner directly into the #181A1B Footer */}
      <div
        aria-hidden="true"
        data-navbar-dark
        className="pointer-events-none absolute inset-x-0 bottom-0 top-1/2 z-0 bg-[#181A1B]"
      />
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto w-full max-w-[1920px] px-4 sm:px-8 lg:px-12"
      >
        {/* Flat Solid Architectural CTA Card (Univens Palette) */}
        <div className="relative w-full overflow-hidden rounded-[4px] border border-white/25 bg-[#135126] px-5 py-12 text-center sm:px-12 sm:py-16 lg:px-16 lg:py-20">

          {/* Foreground: Reference CTA Resting Banner -> Inline 1-Step Form */}
          <div className="relative z-10 mx-auto w-full">
            <AnimatePresence mode="wait" initial={false}>
              {!isFormOpen ? (
                <motion.div
                  key="cta-resting"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto flex max-w-2xl flex-col items-center"
                >
                  <h2 className="font-display text-[24px] font-normal leading-[1.2] tracking-[-0.015em] text-white sm:text-[32px] lg:text-[38px]">
                    Register to stay updated with opportunities of your{" "}
                    <span className="font-sans font-normal italic">
                      interest
                    </span>
                  </h2>

                  <p className="mt-3 max-w-md font-sans text-xs font-light leading-[1.6] text-white/90 sm:mt-3.5 sm:text-sm">
                    Select the capabilities relevant to your business and get
                    notified when matching initiatives open—one step at a time.
                  </p>

                  {savedRecord && (
                    <p className="mt-3.5 font-sans text-xs font-normal text-white/85">
                      Registered as{" "}
                      <span className="font-medium text-white">
                        {savedRecord.email}
                      </span>{" "}
                      <span aria-hidden="true">·</span>{" "}
                      {savedRecord.interests.join(" · ")}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsFormOpen(true)}
                    className="mt-6 inline-flex h-10 items-center justify-center rounded-[2px] bg-white px-6 font-sans text-xs font-medium tracking-[0.01em] text-[#181A1B] whitespace-nowrap transition-colors duration-150 hover:bg-[#DEEFE4] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBB40] sm:mt-7 sm:h-11 sm:px-7 sm:text-sm"
                  >
                    {savedRecord ? "Update preferences" : "Register now"}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="cta-step-form"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto flex w-full max-w-2xl flex-col gap-4"
                >
                  <h2 className="font-display text-lg font-normal leading-[1.3] tracking-[-0.01em] text-white sm:text-xl">
                    Register for opportunities of your{" "}
                    <span className="font-sans font-normal italic">
                      interest
                    </span>
                  </h2>

                  <OpportunitiesStepForm
                    variant="dark"
                    initialSavedRecord={savedRecord}
                    onSaved={(record) => setSavedRecord(record)}
                    onClose={() => setIsFormOpen(false)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
