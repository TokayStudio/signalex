export default function FeedFilters({ sources, active, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-3">
      {/* Chip "Tout" */}
      <button
        onClick={() => onChange('all')}
        className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
          active === 'all'
            ? 'bg-primary text-white'
            : 'bg-card text-secondary shadow-card'
        }`}
      >
        Tout
      </button>

      {sources.map(source => (
        <button
          key={source.id}
          onClick={() => onChange(source.id)}
          className="flex-shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shadow-card"
          style={
            active === source.id
              ? { backgroundColor: source.color || '#007AFF', color: '#fff' }
              : { backgroundColor: '#fff', color: '#8E8E93' }
          }
        >
          <span>{source.emoji}</span>
          <span className="max-w-[100px] truncate">{source.title}</span>
        </button>
      ))}
    </div>
  )
}
