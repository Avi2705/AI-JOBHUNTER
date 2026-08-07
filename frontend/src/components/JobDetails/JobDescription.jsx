import React from "react";
import styles from "./JobDescription.module.css";

// ── Section block ─────────────────────────────────────────────────────────────
function Section({ title, icon, items, emptyText }) {
  if (!items?.length) return null;
  return (
    <div className="mb-5">
      <h4 className="flex items-center gap-2 font-semibold text-gray-800 text-sm mb-2">
        <i className={`fa-solid ${icon} text-primary text-xs`} />
        {title}
      </h4>
      <ul className="space-y-1.5 pl-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
            <span className="text-primary mt-1 shrink-0">•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function JobDescription({ jobData }) {
  const {
    description, skills, responsibilities,
    requirements, benefits, education,
    experience, type, workMode,
  } = jobData;

  const hasStructured =
    (responsibilities?.length > 0) ||
    (requirements?.length > 0) ||
    (benefits?.length > 0);

  return (
    <div className="bg-white border border-base-200 rounded-2xl shadow-sm overflow-hidden mb-6">
      {/* Section: AI-generated / manual HTML description */}
      {description && (
        <div className="p-5 border-b border-base-200">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-file-lines text-primary text-sm" />
            Job Description
          </h3>
          <div
            className={styles.descriptionContainer}
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
      )}

      {/* Section: Structured fields */}
      {hasStructured && (
        <div className="p-5 border-b border-base-200 space-y-0">
          <Section
            title="Responsibilities"
            icon="fa-list-check"
            items={responsibilities}
          />
          <Section
            title="Requirements"
            icon="fa-circle-check"
            items={requirements}
          />
          <Section
            title="Benefits"
            icon="fa-gift"
            items={benefits}
          />
        </div>
      )}

      {/* Section: Skills */}
      {skills?.length > 0 && (
        <div className="p-5 border-b border-base-200">
          <h4 className="flex items-center gap-2 font-semibold text-gray-800 text-sm mb-3">
            <i className="fa-solid fa-code text-primary text-xs" />
            Required Skills
          </h4>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg font-medium hover:bg-blue-100 transition cursor-default"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Section: Meta info row */}
      <div className="px-5 py-4 bg-base-100 flex flex-wrap gap-4">
        {experience !== undefined && experience !== null && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <i className="fa-solid fa-briefcase text-gray-400" />
            <span className="font-medium">Experience:</span>
            {experience > 0 ? `${experience} year${experience !== 1 ? "s" : ""}` : "No experience required"}
          </div>
        )}
        {education && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <i className="fa-solid fa-graduation-cap text-gray-400" />
            <span className="font-medium">Education:</span>
            {education}
          </div>
        )}
        {type && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <i className="fa-solid fa-clock text-gray-400" />
            <span className="font-medium">Type:</span>
            {type}
          </div>
        )}
        {workMode && (
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <i className="fa-solid fa-location-dot text-gray-400" />
            <span className="font-medium">Work Mode:</span>
            {workMode}
          </div>
        )}
      </div>

      {/* Empty state */}
      {!description && !hasStructured && !skills?.length && (
        <div className="p-8 text-center text-gray-400">
          <i className="fa-solid fa-file-circle-question text-3xl mb-3 block" />
          <p className="text-sm">No job description available for this listing.</p>
        </div>
      )}
    </div>
  );
}
