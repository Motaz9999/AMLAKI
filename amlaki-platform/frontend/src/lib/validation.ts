export const emailRules = {
  required: "Enter your email address.",
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Enter a valid email address.",
  },
};
export const nameRules = {
  validate: (v: string) =>
    v.trim().length >= 2 || "Enter at least two characters.",
  maxLength: { value: 80, message: "Use 80 characters or fewer." },
};
export const passwordRules = {
  required: "Enter a password.",
  minLength: { value: 8, message: "Use at least 8 characters." },
  validate: (v: string) =>
    !v.trim()
      ? "Enter a password."
      : new TextEncoder().encode(v).length <= 72 ||
        "Use a shorter password (72 bytes maximum).",
};
