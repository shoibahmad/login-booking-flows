const bar = 'h-2.5 rounded-full'

/** Pages outside the two flows are drawn as grey shapes, the way the design shows Home. */
export function SkeletonPage({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="pt-8">
      <h1 className="text-24 font-semibold text-ink">{title}</h1>
      <p className="mt-6 text-14 text-soft">{subtitle}</p>
      <div aria-hidden="true" className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 xl:grid-cols-4">
        {[1, 2, 3, 4].map((card) => (
          <div key={card} className="h-[110px] rounded-[14px] border border-line bg-white p-5">
            <div className={`${bar} w-[90px] bg-line-strong`} />
            <div className="mt-2.5 h-[22px] w-[60px] rounded-md bg-line" />
          </div>
        ))}
        {[1, 2].map((card) => (
          <div
            key={card}
            className="col-span-2 flex h-[380px] flex-col gap-3 rounded-[14px] border border-line bg-white p-5"
          >
            {[
              'w-80 bg-line-strong',
              'w-[220px] bg-line',
              'w-80 bg-line',
              'w-[220px] bg-line',
              'w-80 bg-line',
              'w-[220px] bg-line',
            ].map((look, index) => (
              <div key={index} className={`${bar} max-w-full ${look}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
