import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  CheckCircle2,
  Paperclip,
  RotateCcw,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CORE_STRENGTHS } from "../data/univensData";
import { cn } from "../lib/utils";
import type { BriefSubmissionRecord } from "./CxoBriefSelector";

const STORAGE_KEY = "univens_cxo_brief_latest";

const STEPS = [
  { id: "interests", label: "Interests", title: "Areas of interest" },
  { id: "focus", label: "Focus", title: "What you are exploring" },
  { id: "name", label: "Name", title: "Your name" },
  { id: "company", label: "Company", title: "Organization" },
  { id: "email", label: "Email", title: "Work email" },
] as const;

interface OpportunitiesStepFormProps {
  variant?: "light" | "dark";
  initialSavedRecord?: BriefSubmissionRecord | null;
  onSaved?: (record: BriefSubmissionRecord) => void;
  onClose?: () => void;
}

export const OpportunitiesStepForm: React.FC<OpportunitiesStepFormProps> = ({
  variant = "light",
  initialSavedRecord = null,
  onSaved,
  onClose,
}) => {
  const isDark = variant === "dark";
  const shouldReduceMotion = useReducedMotion();
  const hasUserInteractedRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const companyInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(() =>
    initialSavedRecord?.interests?.length
      ? initialSavedRecord.interests
      : ["Direction"]
  );
  const [objective, setObjective] = useState(
    () => initialSavedRecord?.objective ?? ""
  );
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [name, setName] = useState(() => initialSavedRecord?.name ?? "");
  const [organization, setOrganization] = useState(
    () => initialSavedRecord?.organization ?? ""
  );
  const [email, setEmail] = useState(() => initialSavedRecord?.email ?? "");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<BriefSubmissionRecord | null>(
    null
  );

  // Only focus inputs after user actively navigates between steps (never on initial page load)
  useEffect(() => {
    if (!hasUserInteractedRef.current || savedRecord) return;
    const focusTimer = window.setTimeout(() => {
      if (stepIndex === 1) textareaRef.current?.focus();
      if (stepIndex === 2) nameInputRef.current?.focus();
      if (stepIndex === 3) companyInputRef.current?.focus();
      if (stepIndex === 4) emailInputRef.current?.focus();
    }, 180);
    return () => window.clearTimeout(focusTimer);
  }, [stepIndex, savedRecord]);

  const currentStep = STEPS[stepIndex];
  const isLastStep = stepIndex === STEPS.length - 1;
  const isOptionalStep = stepIndex === 1 || stepIndex === 3;

  const themeVars: React.CSSProperties = isDark
    ? ({
        "--dusk-composer-box-bg": "#103018",
        "--dusk-composer-box-border": "rgba(255, 255, 255, 0.24)",
        "--dusk-composer-text": "#FFFFFF",
        "--dusk-composer-muted": "rgba(255, 255, 255, 0.78)",
      } as React.CSSProperties)
    : {};

  const toggleInterest = (item: string) => {
    setErrorMsg(null);
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const validateStep = (index: number): string | null => {
    if (index === 0 && selectedInterests.length === 0) {
      return "Select at least one area of interest to continue.";
    }
    if (index === 2 && !name.trim()) {
      return "Please enter your name.";
    }
    if (index === 4) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email.trim())) {
        return "Please enter a valid work email address.";
      }
    }
    return null;
  };

  const handleNext = () => {
    hasUserInteractedRef.current = true;
    const err = validateStep(stepIndex);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    if (!isLastStep) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    handleSubmit();
  };

  const handleBack = () => {
    hasUserInteractedRef.current = true;
    setErrorMsg(null);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleJumpToStep = (targetIndex: number) => {
    if (targetIndex === stepIndex) return;
    hasUserInteractedRef.current = true;

    if (targetIndex < stepIndex) {
      setErrorMsg(null);
      setStepIndex(targetIndex);
      return;
    }

    for (let i = stepIndex; i < targetIndex; i += 1) {
      const err = validateStep(i);
      if (err) {
        setErrorMsg(err);
        setStepIndex(i);
        return;
      }
    }

    setErrorMsg(null);
    setStepIndex(targetIndex);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files ? Array.from(e.target.files) : [];
    if (picked.length > 0) {
      setAttachedFiles((prev) => {
        const existingKeys = new Set(prev.map((f) => `${f.name}-${f.size}`));
        const uniqueNew = picked.filter(
          (f) => !existingKeys.has(`${f.name}-${f.size}`)
        );
        return [...prev, ...uniqueNew];
      });
    }
    e.target.value = "";
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    const err = validateStep(4);
    if (err) {
      setErrorMsg(err);
      return;
    }

    const record: BriefSubmissionRecord = {
      id: `UNV-${Math.floor(1000 + Math.random() * 9000)}`,
      mode: "opportunities",
      interests: selectedInterests,
      objective: objective.trim(),
      attachedFiles:
        attachedFiles.length > 0
          ? attachedFiles.map((file) => file.name)
          : undefined,
      name: name.trim(),
      organization: organization.trim(),
      email: email.trim(),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage write errors
    }

    setErrorMsg(null);
    setSavedRecord(record);
    onSaved?.(record);
  };

  const handleEditPreferences = () => {
    hasUserInteractedRef.current = true;
    if (savedRecord) {
      setSelectedInterests(
        savedRecord.interests.length > 0
          ? savedRecord.interests
          : ["Direction"]
      );
      setObjective(savedRecord.objective ?? "");
      setName(savedRecord.name ?? "");
      setOrganization(savedRecord.organization ?? "");
      setEmail(savedRecord.email ?? "");
    }
    setSavedRecord(null);
    setErrorMsg(null);
    setStepIndex(0);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <div style={themeVars} className="w-full text-left">
      {/* Flat Step Form Surface */}
      <div
        style={{
          backgroundColor: "var(--dusk-composer-box-bg, #FFFFFF)",
          borderColor: "var(--dusk-composer-box-border, #D0CDD3)",
        }}
        className="relative overflow-hidden rounded-[4px] border px-4 pt-3.5 pb-3 transition-colors duration-200 sm:px-5 sm:pt-4 sm:pb-3.5"
      >

          {savedRecord ? (
            <div className="relative z-10 space-y-4">
              <div
                style={{ color: "var(--dusk-composer-muted, #555555)" }}
                className="flex items-center justify-between text-xs font-medium tracking-[0.015em]"
              >
                <span>Registration confirmed</span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "tabular-nums",
                      isDark ? "text-white/90" : "text-[#135126]"
                    )}
                  >
                    {savedRecord.id}
                  </span>
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close registration form"
                      className={cn(
                        "inline-flex h-6 w-6 items-center justify-center bg-transparent opacity-75 transition-opacity hover:opacity-100 cursor-pointer",
                        isDark ? "text-white/80" : "text-[#555555]"
                      )}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="min-h-[108px] space-y-3 py-1">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className={cn(
                      "mt-0.5 h-5 w-5 shrink-0",
                      isDark ? "text-[#FFBB40]" : "text-[#135126]"
                    )}
                  />
                  <div>
                    <h3
                      className={cn(
                        "font-display text-base font-medium sm:text-lg",
                        isDark ? "text-white" : "text-[#181A1B]"
                      )}
                    >
                      You are registered for updates.
                    </h3>
                    <p
                      className={cn(
                        "mt-0.5 font-sans text-sm font-light",
                        isDark ? "text-white/80" : "text-[#555555]"
                      )}
                    >
                      We will send relevant opportunities to{" "}
                      <span
                        className={cn(
                          "font-medium",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        {savedRecord.email}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <div
                  className={cn(
                    "flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-2.5 font-sans text-xs",
                    isDark
                      ? "border-white/15 text-white/75"
                      : "border-[#181A1B]/10 text-[#555555]"
                  )}
                >
                  <span>
                    Interests:{" "}
                    <span
                      className={cn(
                        "font-medium",
                        isDark ? "text-white" : "text-[#181A1B]"
                      )}
                    >
                      {savedRecord.interests.join(" · ")}
                    </span>
                  </span>
                  {savedRecord.organization && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span>{savedRecord.organization}</span>
                    </>
                  )}
                </div>

                {savedRecord.objective && (
                  <p
                    className={cn(
                      "font-sans text-xs font-light leading-relaxed",
                      isDark ? "text-white/85" : "text-[#181A1B]/85"
                    )}
                  >
                    {savedRecord.objective}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleEditPreferences}
                  className={cn(
                    "inline-flex min-h-[36px] items-center gap-1.5 bg-transparent px-0 font-sans text-xs font-medium transition-opacity duration-200 hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2",
                    isDark
                      ? "text-white focus-visible:ring-white/40"
                      : "text-[#181A1B] focus-visible:ring-[#181A1B]/40"
                  )}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Update preferences</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNext();
              }}
              noValidate
              className="relative z-10"
            >
              {/* Subtle Header Step Label */}
              <div
                style={{ color: "var(--dusk-composer-muted, #555555)" }}
                className="flex items-center justify-between pb-2 font-sans text-xs font-medium tracking-[0.015em]"
              >
                <span>
                  <span className="tabular-nums">
                    Step {stepIndex + 1} of {STEPS.length}
                  </span>{" "}
                  <span aria-hidden="true">·</span> {currentStep.title}
                </span>

                <div className="flex items-center gap-2.5">
                  {isOptionalStep && (
                    <span className="font-normal opacity-75">Optional</span>
                  )}
                  {onClose && (
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close registration form"
                      className="inline-flex h-6 w-6 items-center justify-center bg-transparent opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Active Step Body */}
              <div className="min-h-[126px] sm:min-h-[132px]">
                <AnimatePresence mode="wait" initial={false}>
                  {stepIndex === 0 && (
                    <motion.div
                      key="step-interests"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="space-y-3"
                    >
                      <p
                        className={cn(
                          "font-sans text-sm font-normal sm:text-[15px]",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        Which capabilities or opportunities interest you most?
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {CORE_STRENGTHS.map((strength) => {
                          const isSelected = selectedInterests.includes(
                            strength.name
                          );
                          return (
                            <button
                              key={strength.id}
                              type="button"
                              onClick={() => toggleInterest(strength.name)}
                              aria-pressed={isSelected}
                              className={cn(
                                "flex min-h-[40px] items-center justify-between gap-2 rounded-[2px] border px-3 py-2 text-left font-sans text-xs sm:text-[13px] transition-[background-color,border-color,color] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2",
                                isDark
                                  ? isSelected
                                    ? "border-white bg-white font-medium text-[#181A1B] focus-visible:ring-white/50"
                                    : "border-white/25 bg-transparent font-normal text-white/90 hover:border-white/50 hover:bg-white/10 focus-visible:ring-white/50"
                                  : isSelected
                                    ? "border-[#181A1B] bg-[#181A1B] font-medium text-white focus-visible:ring-[#181A1B]/40"
                                    : "border-[#D0CDD3] bg-white font-normal text-[#181A1B] hover:border-[#181A1B]/50 focus-visible:ring-[#181A1B]/40"
                              )}
                            >
                              <span className="truncate">{strength.name}</span>
                              <Check
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 transition-opacity duration-150",
                                  isSelected ? "opacity-100" : "opacity-0"
                                )}
                                strokeWidth={2}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {stepIndex === 1 && (
                    <motion.div
                      key="step-focus"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="space-y-1.5"
                    >
                      <label
                        htmlFor="opp-step-objective"
                        className={cn(
                          "block font-sans text-sm font-normal sm:text-[15px]",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        What are you working on or looking to stay ahead of?
                      </label>
                      <textarea
                        ref={textareaRef}
                        id="opp-step-objective"
                        value={objective}
                        onChange={(e) => {
                          setErrorMsg(null);
                          setObjective(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleNext();
                          }
                        }}
                        rows={3}
                        placeholder="Share your goals, upcoming initiatives, or specific partnerships you want prioritized..."
                        className={cn(
                          "min-h-[80px] w-full resize-none bg-transparent font-sans text-sm font-light leading-[1.6] focus:outline-none sm:text-[15px]",
                          isDark
                            ? "text-white placeholder:text-white/45"
                            : "text-[#181A1B] placeholder:text-[#181A1B]/40"
                        )}
                      />

                      {attachedFiles.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {attachedFiles.map((file, idx) => (
                            <span
                              key={`${file.name}-${file.size}-${idx}`}
                              className={cn(
                                "inline-flex max-w-[220px] items-center gap-1.5 rounded-[2px] border px-2 py-1 font-sans text-[11px]",
                                isDark
                                  ? "border-white/25 bg-[#135126] text-white"
                                  : "border-[#D0CDD3] bg-[#F4F7F5] text-[#181A1B]"
                              )}
                            >
                              <Paperclip className="h-3 w-3 shrink-0 opacity-65" />
                              <span className="truncate">{file.name}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(idx)}
                                aria-label={`Remove ${file.name}`}
                                className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] opacity-60 transition-opacity hover:opacity-100 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {stepIndex === 2 && (
                    <motion.div
                      key="step-name"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="space-y-3"
                    >
                      <label
                        htmlFor="opp-step-name"
                        className={cn(
                          "block font-sans text-sm font-normal sm:text-[15px]",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        What is your name?
                      </label>
                      <input
                        ref={nameInputRef}
                        id="opp-step-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => {
                          setErrorMsg(null);
                          setName(e.target.value);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Type your full name"
                        className={cn(
                          "w-full border-b bg-transparent py-2 font-sans text-base font-light transition-colors focus:outline-none sm:text-lg",
                          isDark
                            ? "border-white/25 text-white placeholder:text-white/45 focus:border-white"
                            : "border-[#181A1B]/18 text-[#181A1B] placeholder:text-[#181A1B]/38 focus:border-[#181A1B]"
                        )}
                      />
                    </motion.div>
                  )}

                  {stepIndex === 3 && (
                    <motion.div
                      key="step-company"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="space-y-3"
                    >
                      <label
                        htmlFor="opp-step-company"
                        className={cn(
                          "block font-sans text-sm font-normal sm:text-[15px]",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        Which organization or company are you with?
                      </label>
                      <input
                        ref={companyInputRef}
                        id="opp-step-company"
                        type="text"
                        autoComplete="organization"
                        value={organization}
                        onChange={(e) => {
                          setErrorMsg(null);
                          setOrganization(e.target.value);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Company name"
                        className={cn(
                          "w-full border-b bg-transparent py-2 font-sans text-base font-light transition-colors focus:outline-none sm:text-lg",
                          isDark
                            ? "border-white/25 text-white placeholder:text-white/45 focus:border-white"
                            : "border-[#181A1B]/18 text-[#181A1B] placeholder:text-[#181A1B]/38 focus:border-[#181A1B]"
                        )}
                      />
                    </motion.div>
                  )}

                  {stepIndex === 4 && (
                    <motion.div
                      key="step-email"
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: 0.2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="space-y-3"
                    >
                      <label
                        htmlFor="opp-step-email"
                        className={cn(
                          "block font-sans text-sm font-normal sm:text-[15px]",
                          isDark ? "text-white" : "text-[#181A1B]"
                        )}
                      >
                        Where should we send relevant updates,{" "}
                        <span className="font-medium">
                          {name.trim() || "there"}
                        </span>
                        ?
                      </label>
                      <input
                        ref={emailInputRef}
                        id="opp-step-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setErrorMsg(null);
                          setEmail(e.target.value);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="name@company.com"
                        className={cn(
                          "w-full border-b bg-transparent py-2 font-sans text-base font-light transition-colors focus:outline-none sm:text-lg",
                          isDark
                            ? "border-white/25 text-white placeholder:text-white/45 focus:border-white"
                            : "border-[#181A1B]/18 text-[#181A1B] placeholder:text-[#181A1B]/38 focus:border-[#181A1B]"
                        )}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className={cn(
                    "mt-2 font-sans text-xs font-medium",
                    isDark ? "text-[#FFBB40]" : "text-[#B42318]"
                  )}
                >
                  {errorMsg}
                </p>
              )}

              {/* Hidden File Input for Step 2 */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp"
                onChange={handleFileChange}
                className="hidden"
                tabIndex={-1}
              />

              {/* Bottom Toolbar */}
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {stepIndex > 0 && (
                    <button
                      type="button"
                      onClick={handleBack}
                      aria-label="Previous step"
                      title="Previous step"
                      style={{
                        color: "var(--dusk-composer-muted, #555555)",
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-80 transition-opacity duration-200 hover:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}

                  {stepIndex === 1 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Include files"
                      title="Include files"
                      style={{
                        color: "var(--dusk-composer-muted, #555555)",
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-80 transition-opacity duration-200 hover:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
                    >
                      <Paperclip className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  )}

                  {isOptionalStep && (
                    <button
                      type="button"
                      onClick={handleNext}
                      style={{
                        color: "var(--dusk-composer-muted, #555555)",
                      }}
                      className="inline-flex h-8 items-center bg-transparent px-2 font-sans text-xs font-normal opacity-80 transition-opacity duration-200 hover:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
                    >
                      Skip
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  aria-label={isLastStep ? "Complete registration" : "Next step"}
                  title={isLastStep ? "Register" : "Continue"}
                  style={{
                    color: isDark ? "#FFFFFF" : "#181A1B",
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-85 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-100 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/45"
                >
                  {isLastStep ? (
                    <ArrowUp className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  )}
                </button>
              </div>
            </form>
          )}
      </div>

      {/* Minimal Step Navigation Links Directly Underneath */}
      {!savedRecord && (
        <div
          role="navigation"
          aria-label="Registration form steps"
          className="mt-3.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-6"
        >
          {STEPS.map((step, idx) => {
            const isActive = idx === stepIndex;
            const isPast = idx < stepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleJumpToStep(idx)}
                style={{
                  color: isActive
                    ? "var(--dusk-composer-text, #181A1B)"
                    : "var(--dusk-composer-muted, #555555)",
                }}
                className={cn(
                  "relative py-1 font-sans text-xs tracking-[0.015em] whitespace-nowrap transition-opacity duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40",
                  isActive
                    ? "font-medium opacity-100"
                    : isPast
                      ? "font-normal opacity-80 hover:opacity-100"
                      : "font-normal opacity-55 hover:opacity-90"
                )}
              >
                <span>{step.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: "var(--dusk-composer-text, #181A1B)",
                    }}
                    className="absolute inset-x-0 bottom-0 h-px opacity-75"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
