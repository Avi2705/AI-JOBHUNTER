import React from "react";
import MDEditor from "@uiw/react-md-editor";

function TextEditor(props = {}) {
  const {
    label,
    id,
    value,
    onChange,
    placeholder = "",
    isRequired = false,
    aiButton = false,
    description = "",
    handleGenerate,
    generatingDescription = false,
  } = props;
  const handleMarkdownChange = (markdown) => {
    onChange({
      target: {
        name: id,
        value: markdown || "",
      },
    });
  };

  return (
    <div data-color-mode="light" className="space-y-2">
      {/* Label */}
      <label
        htmlFor={id}
        className="font-medium flex items-center justify-between"
      >
        <div className="flex items-center">
          <span>{label}</span>
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </div>

        {aiButton && (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generatingDescription}
            className={`px-4 py-2 rounded-md text-white text-sm transition ${
              generatingDescription
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-black hover:bg-gray-800"
            }`}
          >
            {generatingDescription
              ? "Generating... ⏳"
              : "✨ Generate using AI"}
          </button>
        )}
      </label>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-500">{description}</p>
      )}

      {/* Markdown Editor */}
      <MDEditor
        id={id}
        value={value || ""}
        onChange={handleMarkdownChange}
        height={400}
        preview="edit"
        textareaProps={{
          placeholder:
            placeholder ||
            "Write the job description in Markdown...",
        }}
      />
    </div>
  );
}

export default TextEditor;