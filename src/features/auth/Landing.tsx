import { Link } from 'react-router'

/** The lo-fi landing page. Behind the sign-in cards it has no "Sign In" link and a centred menu. */
export function Landing({ backdrop = false }: { backdrop?: boolean }) {
  return (
    <div className="min-h-dvh bg-[#fafafa] pb-20 font-inter">
      <header className="relative flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6">
        <div className="h-6 w-[110px] bg-[#bfbfbf]" role="img" aria-label="Logo placeholder" />
        <nav
          aria-label="Main"
          className={`absolute top-6 hidden h-[17px] gap-8 text-14 leading-[17px] text-[#737373] md:flex ${
            backdrop
              ? 'left-1/2 -translate-x-1/2'
              : 'left-[417px] bg-white max-xl:left-1/2 max-xl:-translate-x-1/2'
          }`}
        >
          {['Nav 1', 'Nav 2', 'Nav 3', 'Nav 4'].map((item) => (
            <span key={item} className="w-[39px] first:w-[37px]">
              {item}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-6 text-14 leading-[17px]">
          {!backdrop && (
            <Link to="/sign-in" className="text-black hover:underline">
              Sign In
            </Link>
          )}
          <Link to="/sign-in" className="w-[145px] rounded bg-[#1e1e1e] py-2 text-center text-white">
            Join as a Creator
          </Link>
        </div>
      </header>

      <main className="flex flex-col items-center px-6 pt-24 text-center">
        <p className="text-12 leading-[15px] tracking-[0.1em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[700px] text-4xl font-bold text-[#333] md:text-[48px] md:leading-[58px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mt-[21px] max-w-[560px] text-base text-[#737373] md:text-18 md:leading-[22px]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until
          content is finalized.
        </p>
        <div className="mt-[19px] flex items-start gap-3 text-center text-14 leading-[17px]">
          <Link to="/sign-in" className="w-[126px] rounded bg-[#4d4d4d] py-3 text-white">
            Get Started
          </Link>
          <Link
            to="/screens"
            className="w-[126px] rounded border border-[#b3b3b3] bg-white py-3 text-[#4d4d4d]"
          >
            Learn More
          </Link>
        </div>
        <div className="mt-5 grid h-[280px] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-14 text-[#8c8c8c] md:h-[460px]">
          IMAGE PLACEHOLDER
        </div>
      </main>
    </div>
  )
}
