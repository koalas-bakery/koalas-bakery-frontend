import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF4ED] px-6 text-center">
      <div className="max-w-md space-y-6">
        <h1 className="font-dynapuff text-7xl font-bold text-[#3E2723]">404</h1>
        <h2 className="font-dynapuff text-3xl font-semibold text-[#3E2723]">
          Oops! This cookie crumbled away.
        </h2>
        <p className="font-fredoka font-medium text-base text-bakery-divider">
          We couldn&apos;t find the page you were looking for. It might have
          been eaten or never baked in the first place.
        </p>
        <div className="pt-4">
          <Link
            href="/"
            className="inline-block cursor-pointer rounded-xl bg-[#3E2723] px-8 py-3 text-sm md:text-base font-semibold font-fredoka text-white transition-all duration-300 hover:shadow-[0_0_15px_rgba(180,80,20,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none hover:-rotate-1"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
