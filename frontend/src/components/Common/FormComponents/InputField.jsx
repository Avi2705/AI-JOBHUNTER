import React from "react";

function InputField(props = {}) {
  const {
    label,
    id,
    name,
    type = "text",
    value,
    onChange,
    isRequired = false,
    icon = null,
    placeholder = "",
    className = "",
    description = "",
  } = props;
  // `name` falls back to `id` if not explicitly provided
  const fieldName = name ?? id;

  return (
    <div className={`profile-field ${className ?? ""}`}>
      <label htmlFor={id} className="profile-label">
        {icon && <span className="profile-label-icon">{icon}</span>}
        <span>
          {label}
          {isRequired && <span className="text-red-400 ml-0.5">*</span>}
        </span>
      </label>
      {description && (
        <span className="text-slate-400 text-xs mt-0.5">{description}</span>
      )}
      <input
        type={type}
        id={id}
        name={fieldName}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className="profile-input"
        required={isRequired}
      />
    </div>
  );
}

export default InputField;
