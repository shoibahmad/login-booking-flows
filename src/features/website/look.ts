export const siteColors = {
  Purple: { button: '#592eff', swatch: '#592eff' },
  Charcoal: { button: '#18171d', swatch: '#000000' },
  Orange: { button: '#ff4d00', swatch: '#ff4d00' },
  Red: { button: '#e9281f', swatch: '#e9281f' },
}

export const siteFonts = {
  Geist: "'Geist Variable', sans-serif",
  Figtree: "'Figtree Variable', sans-serif",
  'DM Sans': "'DM Sans Variable', sans-serif",
  Urbanist: "'Urbanist Variable', sans-serif",
}

export type Look = { color: keyof typeof siteColors; font: keyof typeof siteFonts }

export const defaultLook: Look = { color: 'Purple', font: 'Geist' }
