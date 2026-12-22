"use client";

import { useState } from "react";
import { Download, Eye, FileText, Mail } from "lucide-react";
import { Button, Card, Modal, PillCTA, Section, SectionLabel } from "@/components/ui";
import type { PublicProfileDTO, PublicResumeDTO } from "@/types/portfolio";

interface ResumeSectionProps {
  profile: PublicProfileDTO;
  resume: PublicResumeDTO | null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function ResumeSection({ profile, resume }: ResumeSectionProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <Section id="resume" spacing="default">
      <SectionLabel label="Resume / CV" />

      <Card
        variant="accent"
        radius="feature"
        className="mt-6 flex flex-col justify-between gap-6 p-5 sm:p-8 lg:flex-row lg:items-center lg:p-9"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:gap-4">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border-default bg-page/60 text-accent sm:h-12 sm:w-12">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0 flex-1">
            <h2 className="break-words font-mono text-base font-semibold text-fg-primary sm:text-xl">
              {resume ? resume.label : `${profile.fullName} — Resume`}
            </h2>

            {resume ? (
              <p className="mt-1.5 break-all font-mono text-xs text-fg-secondary">
                {resume.originalFilename} · {resume.versionTag} ·{" "}
                {formatFileSize(resume.fileSizeBytes)}
              </p>
            ) : (
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-fg-secondary">
                Direct PDF download will be enabled once the latest resume file
                is uploaded through the admin dashboard. You can request a copy
                directly via email anytime.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {resume?.secureUrl ? (
            <>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Preview</span>
              </Button>
              <PillCTA
                label="Download PDF"
                href="/api/public/resume/download"
                external
                arrow="down"
              />
            </>
          ) : (
            <a
              href={`mailto:${profile.email}?subject=${encodeURIComponent(
                `Resume Request — ${profile.fullName}`
              )}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Request Resume</span>
            </a>
          )}
        </div>
      </Card>

      {resume?.secureUrl && (
        <Modal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={resume.label}
          description={`${resume.originalFilename} (${formatFileSize(
            resume.fileSizeBytes
          )})`}
          size="xl"
        >
          <div className="aspect-[4/5] max-h-[68vh] w-full overflow-hidden rounded-xl border border-border-default bg-page">
            <iframe
              src="/api/public/resume/download?inline=1"
              title={`${profile.fullName} resume preview`}
              className="h-full w-full"
            />
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
              Close
            </Button>
            <a
              href="/api/public/resume/download"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </div>
        </Modal>
      )}
    </Section>
  );
}
