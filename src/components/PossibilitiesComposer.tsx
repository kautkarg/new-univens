import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Paperclip, Sparkles, X } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { POSSIBILITY_INQUIRIES } from "../data/univensData";
import { cn } from "../lib/utils";

interface PossibilitiesComposerProps {
  onSubmitInquiry: (inquiry: string, strength: string, files?: File[]) => void;
}

export const PossibilitiesComposer: React.FC<PossibilitiesComposerProps> = ({
  onSubmitInquiry,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isInView = useInView(containerRef, { amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();

  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  const [phase, setPhase] = useState<"typing" | "holding" | "fading">("typing");
  const [userInput, setUserInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const activeScenario = POSSIBILITY_INQUIRIES[scenarioIndex];
  const fullText = activeScenario.inquiry;

  // Keep suggested text visible and never clear or fade it out while the field is focused
  useEffect(() => {
    if (userInput.length > 0) return;

    const prefersReducedMotion =
      shouldReduceMotion ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (prefersReducedMotion) {
      setTypedLength(fullText.length);
      setPhase("holding");
      return;
    }

    if (!isInView) return;

    if (phase === "typing") {
      if (typedLength >= fullText.length) {
        setPhase("holding");
        return;
      }

      const nextChar = fullText[typedLength] ?? "";
      const delayMs =
        nextChar === "—" || nextChar === "," || nextChar === "."
          ? 125
          : nextChar === " "
            ? 44
            : 34;

      const timer = window.setTimeout(() => {
        setTypedLength((prev) => Math.min(fullText.length, prev + 1));
      }, delayMs);

      return () => window.clearTimeout(timer);
    }

    // While focused, hold the suggested text steadily in view without fading it away
    if (isFocused) {
      if (phase === "fading") {
        setPhase("holding");
      }
      return;
    }

    if (phase === "holding") {
      const timer = window.setTimeout(() => {
        setPhase("fading");
      }, 3000);
      return () => window.clearTimeout(timer);
    }

    // phase === "fading"
    const timer = window.setTimeout(() => {
      setScenarioIndex((prev) => (prev + 1) % POSSIBILITY_INQUIRIES.length);
      setTypedLength(0);
      setPhase("typing");
    }, 460);

    return () => window.clearTimeout(timer);
  }, [
    fullText,
    isFocused,
    isInView,
    phase,
    shouldReduceMotion,
    typedLength,
    userInput.length,
  ]);

  const handleGenerate = () => {
    textareaRef.current?.blur();
    setIsFocused(false);
    setUserInput("");
    setScenarioIndex((prev) => (prev + 1) % POSSIBILITY_INQUIRIES.length);
    setTypedLength(0);
    setPhase("typing");
  };

  const handleFocusTextarea = () => {
    setIsFocused(true);
    if (userInput.length === 0) {
      setUserInput(fullText);
      setTypedLength(fullText.length);
      setPhase("holding");
      window.requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (el) {
          const end = fullText.length;
          el.setSelectionRange(end, end);
        }
      });
    }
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
    const trimmed = userInput.trim();
    const filesToSend = attachedFiles.length > 0 ? attachedFiles : undefined;
    if (trimmed.length > 0) {
      onSubmitInquiry(trimmed, activeScenario.strength, filesToSend);
      return;
    }
    onSubmitInquiry(
      activeScenario.inquiry,
      activeScenario.strength,
      filesToSend
    );
  };

  const visibleTypedText = fullText.slice(0, typedLength);
  const showSeededOverlay = !isFocused && userInput.length === 0;
  const hasCustomInput = userInput.trim().length > 0;

  return (
    <div ref={containerRef} className="w-full text-left">
      {/* Crisp Floating Prompt Card Inspired by Calm Conversational Reference */}
      <div
        className={cn(
          "relative overflow-hidden rounded-[4px] border bg-[#F7F8F6] px-4 pt-4 pb-3.5 shadow-[0_20px_54px_-20px_rgba(8,22,13,0.45)] transition-colors duration-200 sm:px-6 sm:pt-5 sm:pb-4",
          isFocused ? "border-white" : "border-white/80"
        )}
      >
        {/* Spacious Prompt Input Area */}
        <div className="relative z-10 min-h-[78px] sm:min-h-[92px]">
          {showSeededOverlay && (
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 select-none font-sans text-[14.5px] font-normal leading-[1.6] text-[#555555] transition-opacity duration-300 sm:text-[15.5px]",
                phase === "fading" ? "opacity-0" : "opacity-90"
              )}
            >
              <span>{visibleTypedText}</span>
              {!isFocused && (
                <motion.span
                  aria-hidden="true"
                  animate={
                    shouldReduceMotion ? undefined : { opacity: [1, 1, 0, 0] }
                  }
                  transition={{
                    duration: 1.05,
                    repeat: Infinity,
                    times: [0, 0.48, 0.52, 1],
                  }}
                  className="ml-0.5 inline-block h-[1.12em] w-[1.5px] translate-y-[0.18em] bg-[#135126] align-baseline"
                />
              )}
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onFocus={handleFocusTextarea}
            onBlur={() => {
              setIsFocused(false);
              if (userInput.trim().length === 0) {
                setUserInput("");
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              } else if (e.key === "Escape") {
                textareaRef.current?.blur();
              }
            }}
            aria-label="Describe what you want to explore with Univens"
            placeholder={
              isFocused
                ? "Tell us what you need to build, fix, or scale..."
                : ""
            }
            rows={3}
            className="relative z-10 min-h-[78px] w-full resize-none bg-transparent font-sans text-[14.5px] font-normal leading-[1.6] text-[#181A1B] placeholder:text-[#555555]/70 focus:outline-none sm:min-h-[92px] sm:text-[15.5px]"
          />
        </div>

        {/* Attached Files List (shown only when user attaches files) */}
        {attachedFiles.length > 0 && (
          <div className="relative z-10 mt-2 mb-1 flex flex-wrap items-center gap-1.5">
            {attachedFiles.map((file, idx) => (
              <span
                key={`${file.name}-${file.size}-${idx}`}
                className="inline-flex max-w-[220px] items-center gap-1.5 rounded-[2px] border border-[#D0CDD3] bg-white px-2.5 py-1 font-sans text-[11.5px] font-normal text-[#181A1B]"
              >
                <Paperclip className="h-3 w-3 shrink-0 text-[#135126]" />
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFile(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] text-[#555555] transition-colors hover:text-[#181A1B] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.md,.png,.jpg,.jpeg,.webp"
          onChange={handleFileChange}
          className="hidden"
          tabIndex={-1}
        />

        {/* Bottom Toolbar: Outlined Attach Brief (left) + Example & Submit Controls (right) */}
        <div className="relative z-10 mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-[2px] border border-[#D0CDD3] bg-white px-3.5 font-sans text-[13px] font-medium text-[#181A1B] whitespace-nowrap transition-colors duration-150 hover:border-[#135126] hover:text-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
          >
            <Paperclip className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>Attach Brief</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              aria-label="Try another example"
              title="Try another example"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#D0CDD3] bg-white text-[#555555] transition-colors duration-150 hover:border-[#135126] hover:text-[#135126] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126]"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              aria-label={
                hasCustomInput
                  ? "Explore your requirement with Univens"
                  : `Explore this ${activeScenario.strength} possibility with Univens`
              }
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-white transition-colors duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#135126] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8F6]",
                hasCustomInput
                  ? "bg-[#135126] hover:bg-[#427451]"
                  : "bg-[#636B65] hover:bg-[#135126]"
              )}
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
