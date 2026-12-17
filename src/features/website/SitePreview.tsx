import { useState, type CSSProperties } from 'react'
import { Icon } from '../../components/Icon'
import checker from '../../assets/checker.svg'
import yoga from '../../assets/yoga.webp'
import { useScale } from '../../lib/useScale'
import { siteColors, siteFonts, type Look } from './look'

/** The website is laid out at this width, then scaled to fit the space it gets. */
const siteWidth = 1440

type SitePreviewProps = { name: string; photo: string; look: Look }

export function SitePreview({ name, photo, look }: SitePreviewProps) {
  const [view, scale] = useScale(siteWidth)
  const [scrolled, setScrolled] = useState(0)

  const style = {
    '--site-color': siteColors[look.color].button,
    fontFamily: siteFonts[look.font],
    width: siteWidth,
    transform: `scale(${scale})`,
  } as CSSProperties

  return (
    <div className="flex h-[719px] max-md:h-[420px]">
      <div
        ref={view}
        tabIndex={0}
        role="region"
        aria-label="Website preview"
        onScroll={({ currentTarget: { scrollTop, scrollHeight, clientHeight } }) =>
          setScrolled(scrollTop / Math.max(1, scrollHeight - clientHeight))
        }
        className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:none]"
      >
        <div style={style} className="relative origin-top-left text-body">
          <SiteMenu />
          <div className="grid grid-cols-[384px_550px_300px] items-start gap-[23px] px-20 pt-[49px] pb-20">
            <Owner name={name} photo={photo} />
            <Posts />
            <Offers />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="relative w-[9px] shrink-0 bg-[#d9d9d9] px-px">
        <div
          className="absolute h-[51px] w-[7px] rounded-full bg-muted"
          style={{ top: `calc(5px + ${scrolled} * (100% - 61px))` }}
        />
      </div>
    </div>
  )
}

function SiteMenu() {
  return (
    <div className="flex h-[73px] items-start justify-between border-b-2 border-line px-10 pt-4 text-[16px] leading-[21px] font-semibold">
      <div className="flex gap-8 pt-2">
        <span className="border-b-2 border-body pb-[3px]">Home</span>
        <span className="text-soft">Exclusive</span>
      </div>
      <div className="flex items-start">
        <span className="pt-4">Log In</span>
        <span className="ml-[23px] rounded-lg bg-(--site-color) px-6 py-[14.25px] text-white">Join</span>
        <span className="mt-0.5 ml-[15px] grid size-9 place-items-center rounded-full bg-cream">
          <Icon name="send" size={20} />
        </span>
      </div>
    </div>
  )
}

function Owner({ name, photo }: { name: string; photo: string }) {
  return (
    <div className="flex flex-col gap-[25px]">
      <div className="relative h-[622px] overflow-hidden rounded-3xl bg-sand text-center">
        <img src={yoga} alt="" className="h-[400px] w-full rounded-3xl object-cover" />
        <div className="absolute top-[347px] left-[138px] size-[108px] overflow-hidden rounded-full">
          <img src={photo} alt="" className="size-full object-cover" />
          <span className="absolute inset-0 rounded-full border-[3px] border-(--site-color)" />
        </div>
        <p className="mt-[61px] flex items-center justify-center gap-1.5 text-[22px] leading-[29px] font-semibold">
          {name}
          <Icon name="badge" size={23} className="-mx-1" />
        </p>
        <p className="mx-6 mt-4 text-[14px] leading-[18.2px] text-soft">
          Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that
          feels good, one mindful step at a time{' '}
          <span className="text-[13px] font-semibold text-(--site-color)">see more</span>
        </p>
        <div className="mx-[22px] mt-3.5 flex gap-2.5 text-[16px] leading-[21px] font-semibold">
          <span className="flex-1 rounded-lg bg-(--site-color) py-[14.25px] text-white">Send Enquiry</span>
          <span className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-line bg-white">
            Connect
            <Icon name="chevronDown" />
          </span>
        </div>
      </div>
      <div className="h-[144px] overflow-hidden rounded-2xl bg-sand pt-3 pl-3">
        <p className="text-[18px] leading-[23px] font-semibold">Highlights</p>
        <div className="mt-[19px] flex gap-2 text-center text-10 font-medium text-soft">
          {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'].map((label) => (
            <span key={label} className="w-[60px] shrink-0">
              <img src={checker} alt="" className="mb-[5px] size-[60px] rounded-full" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function Photo({ tall = false, small = false, more }: { tall?: boolean; small?: boolean; more?: string }) {
  return (
    <span
      className={`grid place-items-center text-[24px] font-semibold text-white ${more ? 'bg-[#535251]' : 'bg-[#d0cecb]'} ${
        tall ? 'row-span-2' : ''
      }`}
    >
      {more ?? <Icon name="image" size={small ? 20 : 24} className="text-body" />}
    </span>
  )
}

function Posts() {
  return (
    <div className="text-[16px] leading-5 font-medium">
      <div className="flex gap-2.5 text-[14px] leading-[18px] font-semibold">
        <span className="rounded-[18px] bg-body px-4 py-2.5 text-white">All</span>
        {['Members Only', 'Public'].map((tab) => (
          <span key={tab} className="rounded-[18px] px-4 py-2.5 text-soft inset-ring inset-ring-line">
            {tab}
          </span>
        ))}
      </div>
      <p className="mt-[13px] text-[15px] leading-5 font-semibold">Recent</p>
      <p className="mt-[19px] flex items-center gap-1 text-[13px] leading-[17px] text-label">
        <Icon name="pin" size={20} className="-mx-1 text-body" />
        <span className="font-semibold">Pinned</span>
        <span className="ml-1 font-normal">1h ago</span>
      </p>
      <div className="mt-3 grid h-[340px] grid-cols-[319px_113px_112px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl">
        <Photo tall />
        <Photo small />
        <Photo small />
        <Photo small />
        <Photo more="+3" />
      </div>
      <p className="mt-3 border-b border-hairline pb-[23px]">
        Sunday market haul + what’s in my studio bag this week
      </p>
      <p className="mt-4 text-[13px] leading-[17px] font-normal text-label">2h ago</p>
      <p className="mt-[9px]">
        Three things I wish someone told me before my first year of teaching yoga: your body will not look
        like your students’ bodies, rest is a practice not a reward, and the...
      </p>
      <p className="mt-[9px] border-b border-hairline pb-[22px] text-[13px] leading-[17px] font-semibold text-ink">
        see more
      </p>
      <p className="mt-4 text-[13px] leading-[17px] font-normal text-label">5h ago</p>
      <div className="mt-[9px] grid h-[340px] grid-cols-[319px_228px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl">
        <Photo tall />
        <Photo />
        <Photo />
      </div>
      <p className="mt-4 border-b border-hairline pb-[23px]">Studio shoot</p>
      <p className="mt-4 text-[13px] leading-[17px] font-normal text-label">18h ago</p>
      <div className="mx-auto mt-[9px] flex h-[440px] w-[248px] items-end justify-end rounded-2xl bg-[#242429] p-3 text-[13px] font-semibold text-white">
        0:48
      </div>
      <p className="mt-3">Quick tip: reset your breath before a hard set</p>
    </div>
  )
}

const plans = [
  { name: 'Community', price: '₹199', note: 'Community posts & Lives' },
  { name: 'Inner Circle', price: '₹599', note: 'Everything + 1:1 access' },
]

function Offers() {
  return (
    <div className="text-[13px] leading-[17px]">
      <div className="relative h-[280px] overflow-hidden rounded-3xl bg-[linear-gradient(138deg,var(--site-color),#1f1930_73%)] px-5 pt-5 text-white">
        <span className="absolute -top-20 left-40 size-[220px] rounded-full bg-white/8" />
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/16 px-2.5 py-[5px] text-[11px] leading-[14px] font-semibold">
          <span className="size-1.5 rounded-full bg-[#f66]" />
          UPCOMING EVENT
        </span>
        <p className="absolute top-[152px] text-[20px] leading-[25.5px] font-semibold">
          Live Q&A: Building a<br />
          Slow Morning Routine
        </p>
        <p className="absolute top-[205px] opacity-70">Sun, Aug 24 · 7:00 PM</p>
        <span className="absolute top-[225px] left-5 rounded-[10px] bg-white px-4 py-[8.5px] font-semibold text-body">
          Set Reminder
        </span>
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        <span className="h-1.5 w-4 rounded-[50%] bg-body" />
        <span className="size-1.5 rounded-full bg-line" />
        <span className="size-1.5 rounded-full bg-line" />
      </div>
      <p className="mt-[25px] flex items-center justify-between text-[18px] leading-[23px] font-semibold">
        Subscriptions <span className="text-[13px] leading-[17px] text-ink">View all ›</span>
      </p>
      <div className="mt-3.5 flex flex-col gap-[13px]">
        {plans.map((plan) => (
          <div key={plan.name} className="rounded-2xl bg-sand p-[21px] inset-ring-2 inset-ring-line">
            <p className="text-[16px] leading-[21px] font-semibold">{plan.name}</p>
            <p className="mt-1 flex items-baseline gap-[3px] text-label">
              <span className="text-[22px] leading-[29px] font-semibold text-body">{plan.price}</span>/mo
            </p>
            <p className="mt-[9px] text-soft">{plan.note}</p>
            <p className="mt-2 rounded-lg bg-(--site-color) py-[14.25px] text-center text-[16px] leading-[21px] font-semibold text-white">
              Subscribe
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
