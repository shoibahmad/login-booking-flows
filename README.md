# Creators.app: login and booking flows

A frontend build of the two flows in the Figma file: signing in or up, and managing 1:1 call bookings. All 45 screens are covered, including every error, dialog, menu and message.

**Live demo:** <https://login-booking-flows.vercel.app>

## Try it

Start at `/` and choose **Sign In**, or open **`/screens`** for a list of every screen in the design. Each one has its own address, and ← → flips through them.

There is no server. Accounts and bookings are kept in the browser, and nothing is sent anywhere.

| To see           | Do this                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A normal sign-in | Use `aanya@example.com` with any password of 8 or more characters                                                        |
| A wrong password | Use the same email with a shorter password                                                                               |
| A new account    | Use any other email                                                                                                      |
| A mobile sign-in | Use any Indian mobile number. Any 6-digit code works, except `000000`                                                    |
| A taken username | Type `aanya` while signed in as someone else                                                                             |
| Photo errors     | Pick a file over 5 MB, or go offline before picking one                                                                  |
| Call reminders   | Open the menu on your name in the sidebar. The demo takes place on Monday, October 5, 2026, and the menu moves its clock |

## Run it

Needs Node 22.19 or newer. Older 22.x releases cannot run the tests: jsdom's copy of undici needs zstd support.

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # formatting, lint, types, tests and production build
```

To deploy on Vercel, import the repository and keep the defaults. `vercel.json` sends every address to the app.

## How it is built

React 19, TypeScript, Vite, Tailwind CSS 4 and React Router 8. Tests use Vitest and Testing Library.

```
src/
  app/                 addresses, page titles, tests of both flows
  features/auth/       sign-in cards, profile, photo crop, demo accounts
  features/website/    "Here's your website" and its live preview
  features/bookings/   hours, days off, requests, calls, dialogs
  features/shell/      sidebar, call reminder, pages outside the flows
  components/          buttons, fields, dialogs, menus, icons
  screens/             the 45 screens, each a live component held in one state
  styles/tokens.css    every colour, text size and shadow from the design
```

- **Rules are separate from screens.** Copying hours, picking date ranges, checking passwords and working out when a call can be joined are plain functions (`hours.ts`, `daysOff.ts`, `rules.ts`, `calls.ts`) with their own tests.
- **The screen list uses the real components.** It only passes them a starting state, so it cannot drift away from the app.
- **Dialogs use the browser's own `<dialog>`**, which keeps the keyboard inside and closes on Escape.
- **It works on phones.** The design is desktop only, so smaller sizes are my reading of it.

## How closely it matches

`npm run match` opens each screen in Chromium, compares it with the design's export pixel by pixel, and saves a picture of the differences. At the design's own size, every screen differs by less than 1%.

The exports are not in this repository. To run the comparison, save each frame as a PNG at 1x in `design/reference`, named after its address (`login-01.png` to `booking-19.png`), and run `npx playwright install chromium` once.

## Choices worth knowing

Where the design disagrees with itself, the live app uses one version, and `/screens` shows each one as drawn:

- The bookings page is drawn several times with different blocks. The app uses "Requests and calls".
- The availability screens switch between two greys and leave out two sidebar links. The app uses one look and the full sidebar.
- The sidebar shows one person's name next to another's address. The app shows whoever is signed in.
- One note says the call reminder appears 30 minutes before a call, but the screen it belongs to says 10. The app uses 10, which is also when the lobby opens.

Two small fixes: one line in the barter card and one in the website preview were cut off, so they are slightly smaller or higher. The "2 s OPTIONAL" text on the bookings intro and the lighter text colours, some of which fall short of WCAG AA contrast, are kept as drawn.

Parts without a screen in the design stay minimal. The pricing tab only lists prices, pages outside the two flows use the grey shapes from Home, and the call room, past calls and public booking page show a short message. "Cancel all upcoming calls" asks for confirmation first.

## Credits

Sample photos come from the supplied design file. Claude (Anthropic) was used for planning, measuring the design, code and tests.
