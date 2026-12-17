/**
 * Stand-in for a server. Accounts are kept in this browser only, and nothing is sent anywhere.
 * The demo rules are listed in the README.
 */
import { createStore, useStore } from '../../lib/store'
import { defaultLook, type Look } from '../website/look'

export type Profile = { firstName: string; lastName: string; username: string; photo?: string }

export type Account = {
  /** The email or mobile number the person signs in with. */
  id: string
  password?: { salt: string; hash: string }
  profile?: Profile
  look: Look
}

type AccountsState = { accounts: Record<string, Account>; signedIn?: string }

export const demoEmail = 'aanya@example.com'
const reservedUsernames = ['admin', 'creators', 'karina', 'maya']

const start: AccountsState = { accounts: { [demoEmail]: { id: demoEmail, look: defaultLook } } }
export const accountsStore = createStore<AccountsState>(start, 'creators.accounts')

export function useAccount(): Account | undefined {
  const { accounts, signedIn } = useStore(accountsStore)
  return signedIn ? accounts[signedIn] : undefined
}

const keyOf = (id: string) => id.trim().toLowerCase()

export function accountExists(email: string): boolean {
  return keyOf(email) in accountsStore.get().accounts
}

function openAccount(id: string, password?: Account['password']) {
  const key = keyOf(id)
  accountsStore.set(({ accounts }) => ({
    accounts: { ...accounts, [key]: accounts[key] ?? { id: key, password, look: defaultLook } },
    signedIn: key,
  }))
}

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')

async function hashPassword(password: string, salt: string): Promise<string> {
  const text = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', text.encode(password), 'PBKDF2', false, ['deriveBits'])
  const options = { name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(salt), iterations: 100_000 }
  return toHex(new Uint8Array(await crypto.subtle.deriveBits(options, key, 256)))
}

export async function createAccount(email: string, password: string) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  openAccount(email, { salt, hash: await hashPassword(password, salt) })
}

/** Gives back what went wrong, if anything. */
export async function logIn(email: string, password: string): Promise<string | undefined> {
  const saved = accountsStore.get().accounts[keyOf(email)]?.password
  const correct = saved ? (await hashPassword(password, saved.salt)) === saved.hash : password.length >= 8
  if (!correct) return 'Incorrect password. Try again or reset it.'
  openAccount(email)
}

export function logInWithCode(phone: string, code: string): string | undefined {
  if (code === '000000') return "That code didn't match. Try again."
  openAccount(phone)
}

export function logInWith(provider: 'Google' | 'Apple') {
  openAccount(`${provider.toLowerCase()}-demo`)
}

/** Skips the sign-in steps, for people who only want to see the bookings. */
export function logInAsDemo(photo: string) {
  openAccount(demoEmail)
  updateAccount({ profile: { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya', photo } })
}

export function logOut() {
  accountsStore.set(({ accounts }) => ({ accounts }))
}

export function usernameTaken(username: string): boolean {
  const { accounts, signedIn } = accountsStore.get()
  if (username === 'aanya' && signedIn !== demoEmail) return true
  const others = Object.values(accounts).filter((account) => account.id !== signedIn)
  return (
    reservedUsernames.includes(username) || others.some((account) => account.profile?.username === username)
  )
}

export function updateAccount(changes: Partial<Pick<Account, 'profile' | 'look'>>) {
  accountsStore.set((state) => {
    const account = state.signedIn && state.accounts[state.signedIn]
    if (!account) return state
    return { ...state, accounts: { ...state.accounts, [account.id]: { ...account, ...changes } } }
  })
}
