import React, { useState } from "react";
import { X } from "lucide-react";

export default function TagInput({
  value = [], // Can be an Array or a comma-separated String
  onChange,
  label,
  placeholder = "Type and press Enter or comma...",
  disabled = false,
  className = "",
  containerClassName = "",
  tagClassName = "",
}) {
  const [inputValue, setInputValue] = useState("");

  // Normalize input value into an Array
  const tags = Array.isArray(value)
    ? value
    : typeof value === "string" && value.length > 0
      ? value
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = () => {
    const trimmed = inputValue.trim().replace(/,/g, "");
    if (trimmed && !tags.includes(trimmed)) {
      const nextTags = [...tags, trimmed];
      onChange?.(nextTags);
      setInputValue("");
    }
  };

  const removeTag = (indexToRemove) => {
    const nextTags = tags.filter((_, index) => index !== indexToRemove);
    onChange?.(nextTags);
  };

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label className="mb-2 block font-medium text-xs text-[#552C1E]">
          {label}
        </label>
      )}

      <div
        className={`flex min-h-[48px] w-full flex-wrap items-center gap-2 rounded-xl bg-[#F8F3EE] px-3 py-2 transition-all focus-within:ring-2 focus-within:ring-[#c7c6c6] ${
          disabled ? "opacity-60 cursor-not-allowed" : ""
        } ${className}`}
      >
        {tags.map((tag, index) => (
          <span
            key={index}
            className={`inline-flex items-center gap-1 rounded-lg bg-[#552C1E]/90 px-2.5 py-1 font-medium text-[#F8F3EE] ${tagClassName}`}
          >
            {tag}
            {!disabled && (
              <button
                type="button"
                onClick={() => removeTag(index)}
                className="text-[#F8F3EE]/80 hover:text-[#F8F3EE] transition-colors"
              >
                <X className="size-3.5"/>
              </button>
            )}
          </span>
        ))}

        <input
          type="text"
          disabled={disabled}
          placeholder={tags.length === 0 ? placeholder : ""}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          className="flex-1 min-w-[120px] bg-transparent text-[#552C1E] outline-none placeholder:text-[#552C1E]/50 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
