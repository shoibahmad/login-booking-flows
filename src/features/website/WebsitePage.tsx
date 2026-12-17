import { useState } from 'react'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { siteColors, siteFonts, type Look } from './look'
import { SitePreview } from './SitePreview'

const points = [
  { icon: 'image', text: 'Post exclusive content for your subscribers' },
  { icon: 'card', text: 'Sell memberships & one-off unlocks' },
  { icon: 'link', text: 'Replace every other bio link with this one' },
] as const

type WebsitePageProps = {
  name: string
  username: string
  photo: string
  defaultLook: Look
  onComplete: (look: Look) => void
  onSkip: () => void
}

export function WebsitePage({ name, username, photo, defaultLook, onComplete, onSkip }: WebsitePageProps) {
  const [look, setLook] = useState(defaultLook)

  return (
    <main className="mx-auto min-h-dvh max-w-[1440px] px-4 pt-10 pb-16 font-inter lg:px-12">
      <h1 className="text-center text-[30px] leading-9 font-bold">Here's your website</h1>
      <p className="mt-1 text-center text-15 leading-[18px] text-soft">
        Preview and customize the look — you can always change this later.
      </p>

      <div className="mt-[42px] grid gap-x-[23px] gap-y-6 lg:grid-cols-[minmax(0,800fr)_minmax(0,512fr)] lg:pr-[9px]">
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-window after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:border after:border-line">
          <div className="flex h-11 items-center gap-2 bg-sand px-4">
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="truncate rounded-full bg-white px-3 py-[5px] text-12 leading-[15px] text-label">
              creators.app/{username}
            </span>
          </div>
          <SitePreview name={name} photo={photo} look={look} />
        </div>

        <div className="flex flex-col gap-[13px] lg:pt-1">
          <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-7 shadow-sheet lg:h-[574px]">
            <h2 className="text-20 leading-6 font-bold">Make it yours</h2>
            <p className="text-13 leading-4 text-soft">
              Pick a look for your site. You can change this anytime.
            </p>

            <fieldset className="flex flex-col gap-6">
              <legend className="contents">
                <span className="text-13 leading-4 font-medium text-soft">Color</span>
              </legend>
              <div className="flex gap-4">
                {(Object.keys(siteColors) as Look['color'][]).map((color) => (
                  <label
                    key={color}
                    className="flex w-12 flex-col items-center gap-1.5 -mb-px text-11 text-label"
                  >
                    <input
                      type="radio"
                      name="site-color"
                      checked={look.color === color}
                      onChange={() => setLook({ ...look, color })}
                      className="peer sr-only"
                    />
                    <span className="grid size-12 place-items-center rounded-full peer-checked:inset-ring-2 peer-checked:inset-ring-[#17171c] peer-focus-visible:outline-2">
                      <span
                        className="size-9 rounded-full"
                        style={{ background: siteColors[color].swatch }}
                      />
                    </span>
                    {color}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-6">
              <legend className="contents">
                <span className="text-13 leading-4 font-medium text-soft">Font</span>
              </legend>
              <div className="flex flex-col gap-2.5">
                {(Object.keys(siteFonts) as Look['font'][]).map((font) => (
                  <label
                    key={font}
                    className="flex items-center gap-3 h-11 rounded-[10px] border border-line bg-sand px-3.5 text-13 leading-4 has-checked:h-[46px] has-checked:border-[1.5px] has-checked:border-[#17171c] has-focus-visible:outline-2"
                  >
                    <input
                      type="radio"
                      name="site-font"
                      checked={look.font === font}
                      onChange={() => setLook({ ...look, font })}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="text-[18px] leading-[normal]"
                      style={{ fontFamily: siteFonts[font] }}
                    >
                      Aa
                    </span>
                    {font}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <ul className="flex flex-1 flex-col gap-6 rounded-2xl border border-line bg-white p-7 shadow-sheet">
            {points.map(({ icon, text }) => (
              <li key={icon} className="flex items-center gap-3 text-base leading-[19px] text-soft">
                <Icon name={icon} size={19} className="text-body" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-[42px] flex flex-wrap gap-[17px]">
        <Button
          size="lg"
          tone="brand"
          onClick={() => onComplete(look)}
          className="h-16 w-[278px]! font-medium!"
        >
          Complete Building the Website
        </Button>
        <Button
          size="lg"
          tone="outline"
          onClick={onSkip}
          className="h-16 w-[217px]! bg-cream! font-normal! text-body!"
        >
          Skip to Dashboard
        </Button>
      </div>
    </main>
  )
}
