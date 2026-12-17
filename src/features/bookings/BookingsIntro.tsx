import { Icon } from '../../components/Icon'
import { Button } from '../../components/Button'

/** What people see before they have set any hours. */
export function BookingsIntro({ onStart }: { onStart: () => void }) {
  return (
    <div className="pt-10 lg:pl-1.5">
      <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
      <p className="mt-1 text-14 text-soft">Get booked for 1:1 calls by fans and brands.</p>

      <section className="relative mt-5 flex items-center overflow-hidden rounded-3xl bg-ink px-6 py-10 sm:h-[404px] sm:px-14 sm:py-0">
        <RequestPicture />
        <div className="relative max-w-[520px]">
          <p className="text-12 font-semibold tracking-[0.16em] text-on-dark-soft">BOOKINGS · 1:1 CALLS</p>
          <h2 className="mt-[18px] text-[30px] leading-[1.21] font-semibold text-white sm:text-[38px] sm:leading-[46px]">
            Get paid for your time,
            <br className="max-sm:hidden" /> and let brands come to you
          </h2>
          <p className="mt-[18px] text-16 leading-[25px] text-on-dark">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours
            and prices — and approve every request.
          </p>
          <Button
            tone="light"
            onClick={onStart}
            className="mt-[18px] h-12 rounded-xl! px-[22px]! text-15! focus-visible:outline-white"
          >
            Set up bookings
            <Icon name="arrowUpRight" />
          </Button>
          <p className="mt-[18px] text-13 text-on-dark-faint">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>
      </section>

      <section aria-labelledby="steps-title" className="mt-5 rounded-[20px] border border-line">
        <div className="flex h-[52px] items-center justify-between px-7">
          <h2 id="steps-title" className="text-12 font-semibold tracking-[0.13em] text-soft">
            GET STARTED · 2 STEPS + 2 s OPTIONAL
          </h2>
          <p className="flex items-center gap-1 text-12 font-medium whitespace-nowrap text-soft">
            <span className="h-1 w-7 rounded-full bg-line" />
            <span className="mr-1.5 h-1 w-7 rounded-full bg-line" />0 of 2 done
          </p>
        </div>
        <ol className="grid border-t border-line md:grid-cols-2">
          <li className="px-7 pt-6 pb-7">
            <Step number={1} title="Set your hours & prices">
              Pick when people can book you and what each call costs — all on one page.
            </Step>
            <Button onClick={onStart} className="mt-6">
              <Icon name="calendar" size={14} />
              Set hours & prices
            </Button>
          </li>
          <li className="border-line px-7 pt-6 pb-7 max-md:border-t md:border-l">
            <Step number={2} title="Let AI take brand calls" optional>
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </Step>
          </li>
        </ol>
      </section>
    </div>
  )
}

type StepProps = { number: number; title: string; optional?: boolean; children: string }

function Step({ number, title, optional = false, children }: StepProps) {
  return (
    <>
      <span className="grid size-[30px] place-items-center rounded-lg bg-tint text-13 font-semibold">
        {number}
      </span>
      <div className="mt-2.5 flex h-[22px] items-center gap-[9px]">
        <h3 className="text-17 font-semibold text-ink">{title}</h3>
        {optional && <span className="rounded-full bg-tint px-2.5 py-1 text-11 font-medium">Optional</span>}
      </div>
      <p className="mt-2.5 text-14 leading-[21px] text-soft">{children}</p>
    </>
  )
}

/** Decoration: rings with a tilted request card on top. */
function RequestPicture() {
  return (
    <div
      aria-hidden="true"
      className="absolute top-[202px] right-[clamp(130px,calc(100%-908px),186px)] hidden xl:block"
    >
      {[
        { size: 420, shade: 'border-white/7' },
        { size: 300, shade: 'border-white/9' },
        { size: 180, shade: 'border-white/12' },
      ].map(({ size, shade }) => (
        <span
          key={size}
          className={`absolute -translate-1/2 rounded-full border ${shade}`}
          style={{ width: size, height: size }}
        />
      ))}
      <div className="absolute top-[-72.6px] left-[-192.8px] h-[108.6px] w-[260px] rotate-[2.9deg] rounded-2xl bg-white p-4 shadow-dialog">
        <div className="flex items-center text-ink">
          <span className="grid size-6 place-items-center rounded-full bg-tint text-[9px] font-semibold text-body">
            P
          </span>
          <div className="ml-2 flex-1">
            <p className="text-13 leading-[17px] font-semibold">Priya Sharma</p>
            <p className="text-11 leading-[14px] text-soft">Video · 30 min · Thu 4:00 PM</p>
          </div>
          <p className="text-13 font-semibold">₹1,500</p>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-center text-13 font-semibold">
          <span className="w-[112px] rounded-[10px] border border-line py-2 text-ink">Decline</span>
          <span className="w-[110px] rounded-[10px] bg-ink py-2 text-white">Accept</span>
        </div>
      </div>
      <p className="absolute top-[60px] left-[-80px] flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-11 font-semibold whitespace-nowrap text-ink shadow-dialog">
        <Icon name="handshake" size={12} />
        Nike wants a collab call
      </p>
    </div>
  )
}
