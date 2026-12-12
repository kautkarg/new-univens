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
      {/* Flat Plain Prompt Composer */}
      <div
        style={{
          backgroundColor: "var(--dusk-composer-box-bg, #FFFFFF)",
          borderColor: isFocused
            ? "var(--dusk-composer-text, #181A1B)"
            : "var(--dusk-composer-box-border, #D0CDD3)",
        }}
        className="relative overflow-hidden rounded-[4px] border px-4 pt-3.5 pb-3 transition-colors duration-200 sm:px-5 sm:pt-4 sm:pb-3.5"
      >

          {/* Subtle Slow-Blinking Header Label */}
          <div className="relative z-10 flex items-center pb-1.5">
            <motion.span
              animate={
                shouldReduceMotion
                  ? { opacity: 0.72 }
                  : { opacity: [0.34, 0.92, 0.34] }
              }
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{
                color: "var(--dusk-composer-muted, #555555)",
              }}
              className="font-sans text-xs font-medium tracking-[0.015em] transition-colors duration-[620ms] ease-in"
            >
              Thinking
            </motion.span>
          </div>

          {/* Spacious Input Area (Suggested Text Stays Visible on Click) */}
          <div className="relative z-10 min-h-[82px] sm:min-h-[90px]">
            {showSeededOverlay && (
              <div
                aria-hidden="true"
                style={{
                  color: "var(--dusk-composer-text, #181A1B)",
                }}
                className={cn(
                  "pointer-events-none absolute inset-0 select-none font-sans text-sm font-light leading-[1.6] transition-[opacity,color] duration-[620ms] ease-in sm:text-[15px]",
                  phase === "fading"
                    ? "opacity-0"
                    : isFocused
                      ? "opacity-55"
                      : "opacity-90"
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
                    style={{
                      backgroundColor: "var(--dusk-composer-caret, #181A1B)",
                    }}
                    className="ml-0.5 inline-block h-[1.12em] w-[1.5px] translate-y-[0.18em] align-baseline"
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
                  ? "Describe what you want to build, fix, or scale..."
                  : ""
              }
              rows={3}
              style={{
                color: "var(--dusk-composer-text, #181A1B)",
              }}
              className="relative z-10 min-h-[82px] w-full resize-none bg-transparent font-sans text-sm font-light leading-[1.6] placeholder:text-[var(--dusk-composer-muted,#555555)] placeholder:opacity-60 transition-colors duration-[620ms] ease-in focus:outline-none sm:min-h-[90px] sm:text-[15px]"
            />
          </div>

          {/* Attached Files List (shown only when user includes files) */}
          {attachedFiles.length > 0 && (
            <div className="relative z-10 mt-2 flex flex-wrap items-center gap-1.5">
              {attachedFiles.map((file, idx) => (
                <span
                  key={`${file.name}-${file.size}-${idx}`}
                  style={{
                    backgroundColor: "var(--dusk-composer-box-bg, #F4F7F5)",
                    borderColor: "var(--dusk-composer-box-border, #D0CDD3)",
                    color: "var(--dusk-composer-text, #181A1B)",
                  }}
                  className="inline-flex max-w-[220px] items-center gap-1.5 rounded-[2px] border px-2 py-1 font-sans text-[11px] font-normal"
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

          {/* Bottom Toolbar: Bare Icon-Only Attach & Generate (left) + Submit ↑ (right) */}
          <div className="relative z-10 mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Include files"
                title="Include files"
                style={{
                  color: "var(--dusk-composer-muted, #555555)",
                }}
                className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-80 transition-[opacity,color] duration-[620ms] ease-in hover:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
              >
                <Paperclip className="h-4 w-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={handleGenerate}
                aria-label="Generate another example"
                title="Generate another example"
                style={{
                  color: "var(--dusk-composer-muted, #555555)",
                }}
                className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-80 transition-[opacity,color] duration-[620ms] ease-in hover:opacity-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              aria-label={
                hasCustomInput
                  ? "Explore your requirement with Univens"
                  : `Explore this ${activeScenario.strength} possibility with Univens`
              }
              style={{
                color: "var(--dusk-composer-text, #181A1B)",
              }}
              className="inline-flex h-8 w-8 items-center justify-center bg-transparent opacity-85 transition-[opacity,transform,color] duration-[620ms] ease-in hover:opacity-100 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
  );
};
