const RULES = [
  { category: 'Investigation', keywords: ['investigation', 'enquête', 'révélation', 'disclose', 'reflets', 'blast', 'off', 'leak', 'lanceur'] },
  { category: 'Politique',     keywords: ['politique', 'parlement', 'sénat', 'élection', 'gouvernement', 'macron', 'assemblée', 'parti', 'vote', 'lfi', 'rn'] },
  { category: 'International', keywords: ['international', 'monde', 'guerre', 'diplomatie', 'europe', 'ukraine', 'états-unis', 'gaza', 'afrique'] },
  { category: 'Économie',      keywords: ['économie', 'finance', 'bourse', 'emploi', 'entreprise', 'marché', 'social', 'budget'] },
  { category: 'Tech',          keywords: ['tech', 'numérique', 'ia', 'intelligence artificielle', 'data', 'cyber', 'internet', 'logiciel', 'startup'] },
  { category: 'Science',       keywords: ['science', 'recherche', 'santé', 'médecine', 'climat', 'environnement', 'nature', 'biodiversité'] },
  { category: 'Culture',       keywords: ['culture', 'cinéma', 'musique', 'livre', 'art', 'festival', 'série', 'théâtre'] },
  { category: 'Société',       keywords: ['société', 'éducation', 'justice', 'inégalité', 'féminisme', 'racisme', 'immigration'] },
]

export const ALL_CATEGORIES = RULES.map(r => r.category)

export function detectCategory(source) {
  const text = [source.title, source.description, source.feedUrl].join(' ').toLowerCase()
  for (const { category, keywords } of RULES) {
    if (keywords.some(k => text.includes(k))) return category
  }
  return 'Actualités'
}

export function groupByCategory(sources) {
  const groups = {}
  for (const s of sources) {
    const cat = s.category || detectCategory(s)
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(s)
  }
  return groups
}
