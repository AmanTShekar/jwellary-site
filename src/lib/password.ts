const COMMON_PASSWORDS = new Set([
  "password", "password1", "password123", "12345678", "123456789",
  "1234567890", "qwerty123", "qwertyuiop", "abc123", "abcdefgh",
  "letmein", "welcome", "admin123", "iloveyou", "sunshine",
  "monkey", "dragon", "master", "passw0rd", "trustno1",
]);

const UPPERCASE = /[A-Z]/;
const LOWERCASE = /[a-z]/;
const DIGIT = /[0-9]/;
const SPECIAL = /[^a-zA-Z0-9]/;

export interface PasswordStrength {
  score: number;
  label: "weak" | "fair" | "strong" | "very-strong";
  errors: string[];
}

/**
 * Returns the label for a numeric score.
 */
function scoreLabel(score: number): PasswordStrength["label"] {
  if (score <= 2) return "weak";
  if (score <= 3) return "fair";
  if (score <= 4) return "strong";
  return "very-strong";
}

/**
 * Evaluate a password's strength and return score + issues.
 */
export function evaluatePassword(password: string): PasswordStrength {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("At least 8 characters");
  }
  if (!UPPERCASE.test(password)) {
    errors.push("One uppercase letter");
  }
  if (!LOWERCASE.test(password)) {
    errors.push("One lowercase letter");
  }
  if (!DIGIT.test(password)) {
    errors.push("One number");
  }
  if (!SPECIAL.test(password)) {
    errors.push("One special character");
  }
  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    errors.push("Common password — choose something unique");
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (UPPERCASE.test(password)) score++;
  if (LOWERCASE.test(password)) score++;
  if (DIGIT.test(password)) score++;
  if (SPECIAL.test(password)) score++;
  if (password.length >= 16) score++;
  if (!COMMON_PASSWORDS.has(password.toLowerCase())) score++;

  return { score, label: scoreLabel(score), errors };
}

export function getPasswordError(password: string): string | null {
  const { errors } = evaluatePassword(password);
  return errors.length > 0 ? errors.join(" · ") : null;
}
