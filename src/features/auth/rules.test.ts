import { describe, expect, it } from 'vitest'
import {
  cleanUsername,
  emailProblem,
  formatPhone,
  maxPhotoBytes,
  passwordProblem,
  phoneProblem,
  photoProblem,
  usernameIdeas,
} from './rules'

it.each(['aanya@example.com', ' aanya@example.com ', 'a.b+c@mail.co.in'])('accepts the email %j', (email) => {
  expect(emailProblem(email)).toBeUndefined()
})

it.each(['aanya.kapoor', 'aanya@', '@example.com', 'aanya@example', 'two words@example.com'])(
  'rejects the email %j',
  (email) => {
    expect(emailProblem(email)).toBe('Please enter a valid email address.')
  },
)

describe('mobile numbers', () => {
  it.each([
    ['9876543210', '+91 98765 43210'],
    ['+91 98765 43210', '+91 98765 43210'],
    ['919876543210', '+91 98765 43210'],
    ['98765', '+91 98765'],
    ['+91 ', ''],
  ])('shows %j as %j', (typed, shown) => {
    expect(formatPhone(typed)).toBe(shown)
  })

  it('wants ten digits that start like a mobile number', () => {
    expect(phoneProblem('+91 98765 43210')).toBeUndefined()
    expect(phoneProblem('+91 98765')).toBeDefined()
    expect(phoneProblem('+91 12345 67890')).toBeDefined()
  })
})

it('asks for 8 characters with a letter, a number and a symbol', () => {
  expect(passwordProblem('Str0ng!pass')).toBeUndefined()
  for (const weak of ['weak123', 'lettersonly!', '12345678!', 'Letters123', 'short1!']) {
    expect(passwordProblem(weak)).toBeDefined()
  }
})

it('takes PNG and JPG photos up to 5 MB', () => {
  expect(photoProblem({ type: 'image/png', size: maxPhotoBytes })).toBeUndefined()
  expect(photoProblem({ type: 'image/jpeg', size: maxPhotoBytes + 1 })).toMatch(/too large/)
  expect(photoProblem({ type: 'image/gif', size: 10 })).toMatch(/isn’t supported/)
})

it('keeps usernames simple and suggests free ones', () => {
  expect(cleanUsername('Aanya Kapoor!')).toBe('aanyakapoor')
  expect(usernameIdeas('aanya', 'Kapoor')).toEqual(['aanya.kapoor', 'aanya_k', 'itsaanya'])
})
