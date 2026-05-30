// Shown by Next.js while the page's async work resolves (e.g. during ISR/SSR).
// Since this site is fully static, this skeleton is mainly visible on very slow
// connections before the JS bundle hydrates.

function SkeletonCard() {
  return (
    <div className="calculator-card animate-pulse">
      {/* Title bar */}
      <div className="h-7 bg-slate-200 rounded-lg w-2/5 mb-2" />
      <div className="h-4 bg-slate-100 rounded w-3/5 mb-6" />
      {/* Tab bar */}
      <div className="flex gap-2 border-b border-slate-100 pb-3 mb-6">
        <div className="h-8 bg-slate-200 rounded-lg w-24" />
        <div className="h-8 bg-slate-100 rounded-lg w-32" />
        <div className="h-8 bg-slate-100 rounded-lg w-24" />
      </div>
      {/* Inputs */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 h-12 bg-slate-100 rounded-lg" />
        <div className="flex-1 h-12 bg-slate-100 rounded-lg" />
      </div>
      {/* Result placeholder */}
      <div className="h-14 bg-slate-100 rounded-xl" />
    </div>
  );
}

export default function Loading() {
  return (
    <>
      {/* Hero skeleton */}
      <div className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-100 animate-pulse">
        <div className="max-w-5xl mx-auto px-4 pt-10 pb-8 text-center">
          <div className="h-12 bg-slate-200 rounded-xl w-72 mx-auto mb-4" />
          <div className="h-6 bg-slate-100 rounded-lg w-96 mx-auto mb-3" />
          <div className="h-4 bg-slate-100 rounded w-2/3 mx-auto mb-2" />
          <div className="h-4 bg-slate-100 rounded w-1/2 mx-auto mb-8" />
          {/* Jump pills */}
          <div className="flex justify-center gap-2">
            {[80, 96, 88, 72, 80].map((w, i) => (
              <div key={i} className={`h-9 bg-slate-200 rounded-full`} style={{ width: w }} />
            ))}
          </div>
        </div>
      </div>

      {/* Calculator skeletons */}
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
        {[0, 1, 2, 3, 4].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </>
  );
}
