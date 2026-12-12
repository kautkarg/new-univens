import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Paperclip, RotateCcw, X } from "lucide-react";
import { CORE_STRENGTHS } from "../data/univensData";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export interface BriefSubmissionRecord {
  id: string;
  mode: "brief" | "opportunities";
  interests: string[];
  objective: string;
  attachedFiles?: string[];
  name: string;
  organization: string;
  email: string;
}

interface CxoBriefSelectorProps {
  initialMode?: "brief" | "opportunities";
  preselectedStrength?: string | null;
  prefilledObjective?: string | null;
  prefilledFiles?: File[];
  compact?: boolean;
  onSubmitted?: (record: BriefSubmissionRecord) => void;
}

const STORAGE_KEY = "univens_cxo_brief_latest";

export const CxoBriefSelector: React.FC<CxoBriefSelectorProps> = ({
  initialMode = "brief",
  preselectedStrength = null,
  prefilledObjective = null,
  prefilledFiles = [],
  compact = false,
  onSubmitted,
}) => {
  const [mode, setMode] = useState<"brief" | "opportunities">(initialMode);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(() =>
    preselectedStrength ? [preselectedStrength] : ["Direction"]
  );
  const [objective, setObjective] = useState(() => prefilledObjective ?? "");
  const [attachedFiles, setAttachedFiles] = useState<File[]>(prefilledFiles);
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<BriefSubmissionRecord | null>(
    null
  );

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (preselectedStrength) {
      setSelectedInterests((prev) =>
        prev.includes(preselectedStrength)
          ? prev
          : [...prev, preselectedStrength]
      );
    }
  }, [preselectedStrength]);

  useEffect(() => {
    if (prefilledObjective) {
      setObjective(prefilledObjective);
      setSavedRecord(null);
      setErrorMsg(null);
    }
  }, [prefilledObjective]);

  useEffect(() => {
    if (prefilledFiles.length > 0) {
      setAttachedFiles(prefilledFiles);
    }
  }, [prefilledFiles]);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing) as BriefSubmissionRecord;
        if (parsed && parsed.email) {
          setSavedRecord(parsed);
        }
      }
    } catch {
      // Ignore storage read issues
    }
  }, []);

  const interestOptions = CORE_STRENGTHS.map((s) => s.name);

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setErrorMsg("Please enter a valid work email address.");
      return;
    }
    if (selectedInterests.length === 0) {
      setErrorMsg("Select at least one area of interest.");
      return;
    }

    const record: BriefSubmissionRecord = {
      id: `UNV-${Math.floor(1000 + Math.random() * 9000)}`,
      mode,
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

    setSavedRecord(record);
    onSubmitted?.(record);
  };

  const handleReset = () => {
    setSavedRecord(null);
    setErrorMsg(null);
    setObjective("");
  };

  if (savedRecord) {
    return (
      <div className="rounded-[4px] border border-[#D0CDD3] bg-white p-4 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#135126]" />
          <div className="space-y-1.5">
            <h3 className="font-display text-lg sm:text-xl font-medium text-[#181A1B]">
              {savedRecord.mode === "brief"
                ? "Thank you. We have received your inquiry."
                : "You are registered for updates."}
            </h3>
            <p className="text-sm text-[#555555]">
              We will reach out to{" "}
              <span className="font-medium text-[#181A1B]">
                {savedRecord.email}
              </span>
              .
            </p>
          </div>
        </div>

        <div className="border-t border-[#D0CDD3]/80 pt-4 space-y-2 text-sm text-[#555555]">
          <p>
            Areas of interest:{" "}
            <span className="font-medium text-[#181A1B]">
              {savedRecord.interests.join(" · ")}
            </span>
          </p>
          {savedRecord.objective && (
            <p className="text-[#181A1B]">{savedRecord.objective}</p>
          )}
          {savedRecord.attachedFiles && savedRecord.attachedFiles.length > 0 && (
            <p className="text-xs text-[#555555]">
              Included files:{" "}
              <span className="font-medium text-[#181A1B]">
                {savedRecord.attachedFiles.join(", ")}
              </span>
            </p>
          )}
        </div>

        <div className="pt-1">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Update preferences
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-[4px] border border-[#D0CDD3] bg-white space-y-5",
        compact ? "p-4 sm:p-5" : "p-4 sm:p-6"
      )}
    >
      {/* Areas of Interest */}
      <div className="space-y-2">
        <span className="block text-sm font-medium text-[#181A1B]">
          Areas of interest
        </span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {interestOptions.map((item) => {
            const checked = selectedInterests.includes(item);
            return (
              <label
                key={item}
                className={cn(
                  "flex items-center gap-2 rounded-[2px] border px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer",
                  checked
                    ? "border-[#135126] bg-[#FAFBF7] text-[#181A1B] font-medium"
                    : "border-[#D0CDD3]/90 bg-white text-[#555555] hover:border-[#181A1B]/40"
                )}
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => toggleInterest(item)}
                />
                <span className="leading-tight">{item}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Requirement / Context */}
      <div className="space-y-1.5">
        <label
          htmlFor={`objective-${compact ? "drawer" : "page"}`}
          className="block text-sm font-medium text-[#181A1B]"
        >
          What are you working on?
        </label>
        <Textarea
          id={`objective-${compact ? "drawer" : "page"}`}
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          placeholder="Tell us what you need to achieve or where you need support."
          className="min-h-[72px] py-2"
        />
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {attachedFiles.map((file, idx) => (
              <span
                key={`${file.name}-${file.size}-${idx}`}
                className="inline-flex max-w-[220px] items-center gap-1 rounded-[2px] border border-[#D0CDD3] bg-[#FAFBF7] px-2 py-1 text-[11px] text-[#181A1B]"
              >
                <Paperclip className="h-3 w-3 shrink-0 text-[#555555]" />
                <span className="truncate">{file.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))
                  }
                  aria-label={`Remove ${file.name}`}
                  className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] text-[#555555] hover:text-[#181A1B] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Contact Info */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label
            htmlFor={`name-${compact ? "drawer" : "page"}`}
            className="block text-xs font-medium text-[#555555]"
          >
            Name *
          </label>
          <Input
            id={`name-${compact ? "drawer" : "page"}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor={`org-${compact ? "drawer" : "page"}`}
            className="block text-xs font-medium text-[#555555]"
          >
            Company
          </label>
          <Input
            id={`org-${compact ? "drawer" : "page"}`}
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Company name"
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <label
            htmlFor={`email-${compact ? "drawer" : "page"}`}
            className="block text-xs font-medium text-[#555555]"
          >
            Email *
          </label>
          <Input
            id={`email-${compact ? "drawer" : "page"}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="h-9"
          />
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-[2px] border border-[#EB5F5A]/50 bg-[#FFC1BF]/25 px-3 py-2 text-xs sm:text-sm text-[#181A1B]"
        >
          {errorMsg}
        </p>
      )}

      <div className="flex justify-end pt-1">
        <Button type="submit" size="default">
          {mode === "brief" ? "Let's explore what's possible" : "Register"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
};
