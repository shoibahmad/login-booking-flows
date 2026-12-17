/** Every check that runs on what people type during sign-in. */

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function emailProblem(email: string): string | undefined {
  return emailPattern.test(email.trim()) ? undefined : 'Please enter a valid email address.'
}

/** Keeps the ten digits of an Indian mobile number, with or without the country code typed. */
function phoneDigits(value: string): string {
  const digits = value.replace(/\D/g, '')
  const withoutCode = value.trim().startsWith('+') || digits.length > 10 ? digits.replace(/^91/, '') : digits
  return withoutCode.slice(0, 10)
}

/** 9876543210 → +91 98765 43210 */
export function formatPhone(value: string): string {
  const digits = phoneDigits(value)
  if (!digits) return ''
  return `+91 ${digits.slice(0, 5)}${digits.length > 5 ? ` ${digits.slice(5)}` : ''}`
}

export function phoneProblem(value: string): string | undefined {
  return /^[6-9]\d{9}$/.test(phoneDigits(value)) ? undefined : 'Please enter a valid mobile number.'
}

export function passwordProblem(password: string): string | undefined {
  const strong =
    password.length >= 8 && /\p{L}/u.test(password) && /\d/.test(password) && /[^\p{L}\d\s]/u.test(password)
  return strong ? undefined : 'Password must be 8+ characters and include a letter, a number, and a symbol.'
}

export const maxPhotoBytes = 5 * 1024 * 1024

export function photoProblem(file: { type: string; size: number }): string | undefined {
  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    return 'This file type isn’t supported. Please use a PNG or JPG under 5MB.'
  }
  return file.size > maxPhotoBytes ? 'This file is too large. Please use a PNG or JPG under 5MB.' : undefined
}

export function cleanUsername(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 30)
}

export function usernameProblem(username: string): string | undefined {
  return username.length >= 3 ? undefined : 'Use at least 3 letters or numbers.'
}

/** aanya + Kapoor → aanya.kapoor, aanya_k, itsaanya */
export function usernameIdeas(username: string, lastName: string): string[] {
  const last = cleanUsername(lastName)
  const ideas = last
    ? [`${username}.${last}`, `${username}_${last[0]}`]
    : [`${username}.official`, `${username}_1`]
  return [...ideas, `its${username}`]
}
