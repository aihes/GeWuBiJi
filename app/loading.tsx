export default function Loading() {
  return (
    <div className="container-prose py-16">
      <div className="animate-pulse">
        <div className="mb-16 max-w-3xl">
          <div className="mb-5 h-4 w-44 rounded-[4px] bg-ink/10" />
          <div className="mb-4 h-16 w-full max-w-2xl rounded-[6px] bg-ink/10" />
          <div className="h-6 w-full max-w-xl rounded-[4px] bg-ink/10" />
        </div>

        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="grid gap-4 py-7 md:grid-cols-[72px_minmax(0,1fr)_96px]">
              <div className="h-4 w-10 rounded-[4px] bg-ink/10" />
              <div>
                <div className="h-8 w-full max-w-xl rounded-[4px] bg-ink/10" />
                <div className="mt-4 h-5 w-full max-w-2xl rounded-[4px] bg-ink/10" />
                <div className="mt-3 flex gap-2">
                  <div className="h-6 w-16 rounded-[3px] bg-ink/10" />
                  <div className="h-6 w-20 rounded-[3px] bg-ink/10" />
                </div>
              </div>
              <div className="h-4 w-20 rounded-[4px] bg-ink/10 md:justify-self-end" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
