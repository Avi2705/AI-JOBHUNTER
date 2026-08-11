import React, { useState } from "react";
import {
  CheckCircle2, ListTodo, Gift, Wrench, Building2,
  GraduationCap, ExternalLink
} from "lucide-react";

/**
 * Clean up text by removing trailing ellipses (... or …), double periods, and trimming whitespace.
 */
function cleanText(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/[\s.…]*(\.{3,}|…)+[\s.…]*$/g, ".") // replace trailing ... with a single period
    .replace(/(\.{3,}|…)/g, " ")                  // replace internal ... with space
    .replace(/\s{2,}/g, " ")                       // normalize multiple spaces
    .trim();
}

/**
 * Parse plain-text description into structured sections if needed.
 */
function parseExternalDescription(raw) {
  if (!raw) return { intro: "", sections: [] };

  const cleaned = cleanText(raw);
  const text = cleaned.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  const HEADING_RE = /^(responsibilities|requirements|qualifications|what you.ll do|what we.re looking for|about the role|about you|skills|experience|benefits|perks|what we offer|nice to have|preferred|minimum qualifications|basic qualifications|job description|overview|the role|your role|role overview)/i;

  const lines = text.split("\n");
  const sections = [];
  let currentHeading = null;
  let currentItems = [];
  let intro = "";
  let introDone = false;

  const flush = () => {
    if (currentHeading && currentItems.length) {
      sections.push({ heading: currentHeading, items: currentItems });
    } else if (!currentHeading && currentItems.length && !introDone) {
      intro = currentItems.join("\n").trim();
      introDone = true;
    }
    currentHeading = null;
    currentItems = [];
  };

  for (const rawLine of lines) {
    const line = cleanText(rawLine);
    if (!line) continue;

    if (HEADING_RE.test(line)) {
      flush();
      let heading = line.replace(/[:\-*#]+$/, "").trim();
      heading = heading
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
      currentHeading = heading;
      continue;
    }

    const isBullet = /^[-•*·▸►✓✔→]/.test(line) || /^\d+[.)]\s/.test(line);
    const cleanLine = line.replace(/^[-•*·▸►✓✔→\d.)\s]+/, "").trim();
    if (!cleanLine) continue;

    if (isBullet || currentHeading) {
      currentItems.push(cleanText(cleanLine));
    } else {
      currentItems.push(line);
    }
  }
  flush();

  return { intro, sections };
}

function SectionCard({ icon, title, iconColor, children }) {
  return (
    <div
      className="rounded-2xl border border-white/8 p-6 transition-all duration-200 hover:border-indigo-500/20 shadow-md mb-5"
      style={{ background: "var(--bg-card-2)" }}
    >
      <h3 className="font-display font-bold text-[#f0f0ff] text-sm mb-4 flex items-center gap-2">
        <span className={iconColor}>{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function BulletList({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-sm text-[#c8c8e8]">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-[7px] shrink-0" />
          <span className="leading-relaxed">{cleanText(item)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function JobDescription({ jobData }) {
  if (!jobData) return null;

  const {
    description = "",
    skills = [],
    responsibilities = [],
    requirements = [],
    benefits = [],
    education,
    experience,
    isExternal = false,
    employer,
  } = jobData;

  const cleanedDescription = cleanText(description);
  const companyName = employer?.userProfile?.companyName || "Company";
  const companyDesc = employer?.userProfile?.companyDescription;

  // Parse text into sections if array fields are missing
  const parsed = (responsibilities.length === 0 && requirements.length === 0)
    ? parseExternalDescription(cleanedDescription)
    : { intro: cleanedDescription, sections: [] };

  const finalResponsibilities = [
    ...responsibilities,
    ...parsed.sections
      .filter((s) => /responsibilities|what you.ll do|your role/i.test(s.heading))
      .flatMap((s) => s.items),
  ]
    .map(cleanText)
    .filter((v, i, a) => v && a.indexOf(v) === i);

  const finalRequirements = [
    ...requirements,
    ...parsed.sections
      .filter((s) => /requirements|qualifications|basic|minimum|looking for/i.test(s.heading))
      .flatMap((s) => s.items),
  ]
    .map(cleanText)
    .filter((v, i, a) => v && a.indexOf(v) === i);

  const finalBenefits = [
    ...benefits,
    ...parsed.sections
      .filter((s) => /benefits|perks|what we offer/i.test(s.heading))
      .flatMap((s) => s.items),
  ]
    .map(cleanText)
    .filter((v, i, a) => v && a.indexOf(v) === i);

  const hasHtml = /<[a-z][\s\S]*>/i.test(cleanedDescription);

  return (
    <div className="space-y-5">
      {/* Overview & Description */}
      {cleanedDescription && (
        <SectionCard
          icon={<span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />}
          title="Job Overview & Description"
          iconColor=""
        >
          {hasHtml ? (
            <div
              className="job-description text-sm text-[#c8c8e8] leading-relaxed space-y-3"
              dangerouslySetInnerHTML={{ __html: cleanedDescription }}
            />
          ) : (
            <div className="text-sm text-[#c8c8e8] leading-relaxed whitespace-pre-line space-y-3">
              {cleanedDescription.split("\n\n").map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {/* Experience Required */}
      {(experience !== undefined && experience !== null) && (
        <SectionCard icon={<GraduationCap size={16} />} title="Required Experience" iconColor="text-amber-400">
          <p className="text-sm text-[#c8c8e8]">
            {experience === 0 ? "Fresher / Entry-Level (0 years experience)" : `${experience}+ years of relevant industry experience.`}
          </p>
        </SectionCard>
      )}

      {/* Key Responsibilities */}
      {finalResponsibilities.length > 0 && (
        <SectionCard icon={<ListTodo size={16} />} title="Key Responsibilities" iconColor="text-indigo-400">
          <BulletList items={finalResponsibilities} />
        </SectionCard>
      )}

      {/* Requirements & Qualifications */}
      {finalRequirements.length > 0 && (
        <SectionCard icon={<CheckCircle2 size={16} />} title="Requirements & Qualifications" iconColor="text-emerald-400">
          <ul className="space-y-2.5">
            {finalRequirements.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-[#c8c8e8]">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-[3px]" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {/* Required Skills */}
      {skills.length > 0 && (
        <SectionCard icon={<Wrench size={16} />} title="Required Skills" iconColor="text-indigo-400">
          <div className="flex flex-wrap gap-2">
            {skills.map((s, i) => (
              <span key={i} className="skill-tag selected">
                {typeof s === "string" ? s : s?.name || String(s)}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Perks & Benefits */}
      {finalBenefits.length > 0 && (
        <SectionCard icon={<Gift size={16} />} title="Perks & Benefits" iconColor="text-violet-400">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {finalBenefits.map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-3 rounded-xl border border-violet-500/15 bg-violet-500/6 text-xs font-medium text-[#d0c8f8]"
              >
                <span className="text-violet-400">✦</span>
                {item}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {/* Education */}
      {education && (
        <SectionCard icon={<GraduationCap size={16} />} title="Education" iconColor="text-amber-400">
          <p className="text-sm text-[#c8c8e8]">{education}</p>
        </SectionCard>
      )}

      {/* About Company */}
      {(companyDesc || isExternal) && (
        <SectionCard icon={<Building2 size={16} />} title={`About ${companyName}`} iconColor="text-indigo-400">
          <p className="text-sm text-[#c8c8e8] leading-relaxed">
            {companyDesc || `${companyName} is hiring for this position.`}
          </p>
        </SectionCard>
      )}
    </div>
  );
}
