export default function SkeletonCard() {
  return (
    <div className="bg-card rounded-card shadow-card overflow-hidden animate-pulse">
      <div className="h-44 bg-bg" />
      <div className="p-4 space-y-3">
        <div className="flex justify-between">
          <div className="h-3 w-24 bg-bg rounded-full" />
          <div className="h-3 w-12 bg-bg rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-bg rounded-full w-full" />
          <div className="h-4 bg-bg rounded-full w-4/5" />
          <div className="h-4 bg-bg rounded-full w-3/5" />
        </div>
        <div className="h-3 w-16 bg-bg rounded-full" />
      </div>
    </div>
  )
}
