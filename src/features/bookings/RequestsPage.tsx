import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../components/Button'
import { Icon } from '../../components/Icon'
import { Tabs } from '../../components/Tabs'
import { useToast } from '../../components/toastContext'
import { CallPanel, PanelButtons } from './CallPanel'
import { CancelAllDialog } from './CancelAllDialog'
import { stageOf, upcoming } from './calls'
import { useNow } from './clock'
import { firstNameOf, formatPrice, isRequest, type Call, type CallRequest } from './data'
import { DeclineDialog } from './DeclineDialog'
import { AgentCard, LinkCard, MonthCards, NextCall, Totals } from './Insights'
import { RequestCard, type CardLook } from './RequestCard'
import { useBookings } from './state'
import { UpcomingList } from './UpcomingList'

/**
 * The design draws this page six times, each with slightly different blocks. The app uses the
 * defaults. The screen list switches blocks on and off to show each version.
 */
export type RequestsLook = {
  cards?: CardLook
  totals?: boolean
  fansTab?: boolean
  brandCall?: boolean
  linkCard?: boolean
  cancelAll?: boolean
  /** Shows the three small number cards, with this as the first number. */
  month?: string
}

type RequestsPageProps = {
  link: string
  look?: RequestsLook
  preset?: { open?: string; declining?: string; declineTop?: number }
}

const notInDesign = (thing: string) => ({
  text: `${thing} isn’t part of this design`,
  tone: 'plain' as const,
})

export function RequestsPage({ link, look = {}, preset = {} }: RequestsPageProps) {
  const {
    cards,
    totals = true,
    fansTab = false,
    brandCall = false,
    linkCard = false,
    cancelAll = true,
    month,
  } = look
  const now = useNow()
  const navigate = useNavigate()
  const toast = useToast()
  const bookings = useBookings()
  const [openId, setOpenId] = useState(preset.open)
  const [decliningId, setDecliningId] = useState(preset.declining)
  const [cancellingAll, setCancellingAll] = useState(false)

  const calls = upcoming(bookings.calls, now)
  const { requests } = bookings
  const open = [...requests, ...calls].find((item) => item.id === openId)
  const declining = requests.find((request) => request.id === decliningId)
  const zone = bookings.timezone.match(/\((.+)\)/)?.[1] ?? ''

  const join = () => toast.show(notInDesign('The call room'))

  function accept(request: CallRequest) {
    bookings.acceptRequest(request)
    setOpenId(undefined)
    toast.show({
      text: `Request accepted · ${firstNameOf(request.person)} is in Upcoming`,
      onUndo: bookings.restore,
    })
  }

  function decline(request: CallRequest) {
    bookings.declineRequest(request.id)
    setDecliningId(undefined)
    toast.show({
      text: `Request declined · ${firstNameOf(request.person)} is refunded ${formatPrice(request.price)}`,
      tone: 'refund',
      onUndo: bookings.restore,
    })
  }

  function cancel(call: Call) {
    bookings.cancelCall(call.id)
    setOpenId(undefined)
    toast.show({
      text: `Call cancelled · ${firstNameOf(call.person)} is refunded ${formatPrice(call.price)}`,
      tone: 'refund',
      onUndo: bookings.restore,
    })
  }

  const pastCalls = (
    <button
      type="button"
      onClick={() => toast.show(notInDesign('The list of past calls'))}
      className={`flex items-center gap-1 font-medium hover:underline ${cards?.photos === false ? 'text-13' : 'text-14'}`}
    >
      Past calls
      <Icon name="chevronRight" size={12} />
    </button>
  )

  return (
    <div className="pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-24 font-semibold text-ink">Bookings</h1>
          <p className="mt-1.5 text-14 text-soft">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button tone="outline" size="md" onClick={() => navigate('/bookings/availability')}>
            <Icon name="calendar" />
            Manage availability & Pricing
          </Button>
          {brandCall && (
            <Button size="md" onClick={() => toast.show(notInDesign('Scheduling a brand call'))}>
              <Icon name="handshake" />
              Schedule a brand call
            </Button>
          )}
        </div>
      </div>

      {totals && (
        <div className="mt-(--totals-gap,32px) border-b border-[#ededed] pb-[23px] xl:mr-[7px] xl:*:mr-0">
          <Totals />
        </div>
      )}

      <div className="mt-(--columns-gap,32px) grid items-start gap-x-6 gap-y-8 xl:grid-cols-[minmax(0,736fr)_minmax(0,340fr)]">
        <div className="min-w-0">
          <div className={`flex items-center ${fansTab ? 'justify-between' : 'justify-end'}`}>
            {fansTab && (
              <Tabs
                label="Who the requests are from"
                current="Fans"
                tabs={[
                  { label: 'Brands', onSelect: () => toast.show(notInDesign('The brands tab')) },
                  { label: 'Fans' },
                ]}
                className="[--tab-space:8px]"
              />
            )}
            {pastCalls}
          </div>

          <SectionTitle
            count={requests.length}
            className="mt-(--section-gap,24px)"
            note="Unanswered requests expire after 48h, or 2h before the call"
          >
            Needs your response
          </SectionTitle>
          {requests.length > 0 ? (
            <ul className="mt-3 flex flex-col gap-3">
              {requests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  look={cards}
                  selected={request.id === openId}
                  onOpen={() => setOpenId(request.id)}
                  onAccept={() => accept(request)}
                  onDecline={() => setDecliningId(request.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="mt-3 rounded-[14px] border border-line px-5 py-8 text-center text-14 text-soft">
              You’re all caught up. New requests show up here.
            </p>
          )}

          <SectionTitle count={calls.length} className="mt-(--section-gap,24px) mb-3">
            Upcoming
          </SectionTitle>
          <UpcomingList
            calls={calls}
            now={now}
            photos={cards?.photos}
            onJoin={join}
            onOpen={(call) => setOpenId(call.id)}
            onCancel={cancel}
          />

          {cancelAll && calls.length > 0 && (
            <div className="mt-11 flex justify-center xl:pl-[38px]">
              <button
                type="button"
                onClick={() => setCancellingAll(true)}
                className="rounded-xl bg-alert px-[22px] py-4 text-13 font-medium text-white hover:bg-danger-ink"
              >
                Cancel all upcoming calls
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 max-xl:order-first">
          {month && <MonthCards waiting={month} />}
          <NextCall call={calls.find((call) => stageOf(call, now) !== 'over')} now={now} onJoin={join} />
          <AgentCard onOpen={() => toast.show(notInDesign('The AI agent’s page'))} />
          {linkCard && (
            <LinkCard link={link} onPreview={() => toast.show(notInDesign('The public booking page'))} />
          )}
        </div>
      </div>

      {open && (
        <CallPanel call={open} zone={zone} photo={cards?.photos} onClose={() => setOpenId(undefined)}>
          {isRequest(open) ? (
            <PanelButtons
              no="Decline"
              yes="Accept"
              onNo={() => {
                setOpenId(undefined)
                setDecliningId(open.id)
              }}
              onYes={() => accept(open)}
            />
          ) : (
            <PanelButtons
              no="Cancel call"
              yes="Done"
              onNo={() => cancel(open)}
              onYes={() => setOpenId(undefined)}
            />
          )}
        </CallPanel>
      )}
      {declining && (
        <DeclineDialog
          request={declining}
          top={preset.declineTop}
          onClose={() => setDecliningId(undefined)}
          onDecline={() => decline(declining)}
        />
      )}
      {cancellingAll && (
        <CancelAllDialog
          calls={calls}
          onClose={() => setCancellingAll(false)}
          onConfirm={() => {
            bookings.cancelAllCalls()
            setCancellingAll(false)
            toast.show({
              text: 'All upcoming calls cancelled · Everyone is refunded',
              tone: 'refund',
              onUndo: bookings.restore,
            })
          }}
        />
      )}
    </div>
  )
}

type SectionTitleProps = { count: number; note?: string; className?: string; children: ReactNode }

function SectionTitle({ count, note, className = '', children }: SectionTitleProps) {
  return (
    <div
      className={`flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${className}`}
    >
      <h2 className="flex items-center gap-2 text-11 font-semibold tracking-[0.055em] text-soft uppercase">
        {children}
        <span className="grid h-[18px] place-items-center rounded-full bg-tint px-[7px] tracking-normal text-ink">
          {count}
        </span>
      </h2>
      {note && <p className="text-12 text-faint sm:text-right">{note}</p>}
    </div>
  )
}
