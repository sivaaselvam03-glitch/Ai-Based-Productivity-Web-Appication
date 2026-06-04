import { AlertCircle, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";

export function Alert({ type = "info", children }) {
  if (!children) {
    return null;
  }

  const isError = type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role={isError ? "alert" : "status"}
      className={clsx(
        "flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm leading-6",
        isError
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-teal-200 bg-teal-50 text-teal-800"
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
