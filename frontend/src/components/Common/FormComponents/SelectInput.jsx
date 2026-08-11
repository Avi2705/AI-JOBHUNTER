import React from "react";

function SelectInput(props = {}) {
  const {
    label,
    id,
    name,
    value,
    onChange,
    options = [],
    isRequired = false,
    optgroup = false,
    className = "",
    description = "",
  } = props;
  const fieldName = name ?? id;

  return (
    <div className={`profile-field ${className ?? ""}`}>
      <label htmlFor={id} className="profile-label">
        {label}
        {isRequired && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {description && (
        <span className="text-slate-400 text-xs mt-0.5">{description}</span>
      )}
      <select
        id={id}
        name={fieldName}
        value={value ?? ""}
        onChange={onChange}
        className="profile-input profile-select"
        required={isRequired}
      >
        {optgroup
          ? options.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ))
          : options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
      </select>
    </div>
  );
}

export default SelectInput;
