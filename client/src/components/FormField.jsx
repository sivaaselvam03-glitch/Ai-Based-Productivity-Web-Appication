export function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  required = true
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-neutral-700">{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="h-11 rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 transition placeholder:text-neutral-400 focus:border-teal-500"
      />
    </label>
  );
}
