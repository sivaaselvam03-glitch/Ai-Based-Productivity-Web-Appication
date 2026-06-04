import sanitizeHtml from "sanitize-html";

const sensitiveFields = new Set([
  "password",
  "confirmPassword",
  "newPassword",
  "currentPassword",
  "token"
]);

function cleanValue(value, key = "") {
  if (typeof value === "string") {
    return sensitiveFields.has(key)
      ? value
      : sanitizeHtml(value, {
          allowedTags: [],
          allowedAttributes: {}
        }).trim();
  }

  if (Array.isArray(value)) {
    return value.map((item) => cleanValue(item, key));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entryValue]) => [
        entryKey,
        cleanValue(entryValue, entryKey)
      ])
    );
  }

  return value;
}

export function sanitizeInput(req, _res, next) {
  if (req.body) {
    req.body = cleanValue(req.body);
  }

  next();
}
