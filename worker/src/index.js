// Signal Worker — proxy RSS + détection intelligente de sources
// Endpoints : GET /rss?url=  |  GET /detect?url=  |  GET /metadata?url=

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const TTL_RSS  = 15 * 60        // 15 minutes
const TTL_META = 24 * 60 * 60  // 24 heures

// Headers réalistes pour ne pas être bloqué
const WEB_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
const FEED_HEADERS = {
  'User-Agent': WEB_UA,
  'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
}
const WEB_HEADERS = {
  'User-Agent': WEB_UA,
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS })
    }

    const url = new URL(request.url)

    try {
      if (url.pathname === '/rss')      return handleRss(url, env)
      if (url.pathname === '/detect')   return handleDetect(url, env)
      if (url.pathname === '/metadata') return handleMetadata(url, env)
      return jsonResponse({ error: 'Endpoint inconnu' }, 404)
    } catch (err) {
      return jsonResponse({ error: err.message }, 500)
    }
  },
}

// ─── /rss ─────────────────────────────────────────────────────────────────────

async function handleRss(url, env) {
  const feedUrl = url.searchParams.get('url')
  if (!feedUrl) return jsonResponse({ error: 'Paramètre url requis' }, 400)

  const cacheKey = `rss:${feedUrl}`
  const cached = await kvGet(env, cacheKey)
  if (cached) return jsonResponse(cached)

  const res = await fetch(feedUrl, { headers: FEED_HEADERS })
  if (!res.ok) return jsonResponse({ error: `Flux inaccessible (HTTP ${res.status})` }, 502)

  const xml = await res.text()
  if (!looksLikeXml(xml)) return jsonResponse({ error: 'La réponse n\'est pas un flux RSS valide' }, 502)

  const items = parseXml(xml)
  const meta  = parseFeedMeta(xml)
  const result = { items, meta, cachedAt: Date.now() }

  await kvSet(env, cacheKey, result, TTL_RSS)
  return jsonResponse(result)
}

// ─── /detect ──────────────────────────────────────────────────────────────────

async function handleDetect(url, env) {
  const targetUrl = url.searchParams.get('url')
  if (!targetUrl) return jsonResponse({ error: 'Paramètre url requis' }, 400)

  try { new URL(targetUrl) } catch {
    return jsonResponse({ error: 'URL invalide — vérifie qu\'elle commence par https://' }, 400)
  }

  const cacheKey = `detect:${targetUrl}`
  const cached = await kvGet(env, cacheKey)
  if (cached) return jsonResponse(cached)

  let result

  const ytInfo = extractYouTubeId(targetUrl)
  if (ytInfo) {
    result = await detectYouTube(ytInfo, targetUrl)
  } else if (looksLikeFeed(targetUrl)) {
    result = await detectFeedDirect(targetUrl)
    // Fallback : si l'URL /feed renvoie 404, on tente le domaine racine
    if (result.error) {
      const base = new URL(targetUrl)
      const websiteResult = await detectFromWebsite(base.origin)
      if (!websiteResult.error) result = websiteResult
    }
  } else {
    result = await detectFromWebsite(targetUrl)
  }

  if (result && !result.error) {
    await kvSet(env, cacheKey, result, TTL_META)
  }

  return jsonResponse(result)
}

// ─── /metadata ────────────────────────────────────────────────────────────────

async function handleMetadata(url, env) {
  const targetUrl = url.searchParams.get('url')
  if (!targetUrl) return jsonResponse({ error: 'Paramètre url requis' }, 400)

  const cacheKey = `meta:${targetUrl}`
  const cached = await kvGet(env, cacheKey)
  if (cached) return jsonResponse(cached)

  const meta = await fetchPageMeta(targetUrl)
  await kvSet(env, cacheKey, meta, TTL_META)
  return jsonResponse(meta)
}

// ─── Détection YouTube ────────────────────────────────────────────────────────

function extractYouTubeId(url) {
  const patterns = [
    { re: /youtube\.com\/@([\w.-]+)/,       type: 'handle'  },
    { re: /youtube\.com\/channel\/(UC[\w-]+)/, type: 'channel' },
    { re: /youtube\.com\/c\/([\w.-]+)/,     type: 'custom'  },
    { re: /youtube\.com\/user\/([\w.-]+)/,  type: 'user'    },
    { re: /youtube\.com\/watch\?v=([\w-]+)/, type: 'video'  },
    { re: /youtu\.be\/([\w-]+)/,            type: 'video'   },
  ]
  for (const { re, type } of patterns) {
    const m = url.match(re)
    if (m) return { id: m[1], type }
  }
  return null
}

async function detectYouTube({ id, type }, originalUrl) {
  try {
    let channelId = type === 'channel' ? id : null

    if (!channelId) {
      const res = await fetch(originalUrl, { headers: WEB_HEADERS })
      if (!res.ok) return { error: `Page YouTube inaccessible (${res.status})` }
      const html = await res.text()

      const cidMatch =
        html.match(/"channelId":"(UC[\w-]+)"/) ||
        html.match(/"externalChannelId":"(UC[\w-]+)"/) ||
        html.match(/channel\/(UC[\w-]+)/)

      if (!cidMatch) return { error: 'Channel ID introuvable — chaîne privée ou URL non supportée' }
      channelId = cidMatch[1]
    }

    const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`
    const rssRes = await fetch(feedUrl, { headers: FEED_HEADERS })
    if (!rssRes.ok) return { error: 'Flux RSS YouTube inaccessible' }
    const xml = await rssRes.text()

    const items = parseXml(xml)
    const meta  = parseFeedMeta(xml)

    // Tente de récupérer l'avatar
    let favicon = null
    try {
      const chanRes = await fetch(`https://www.youtube.com/channel/${channelId}`, { headers: WEB_HEADERS })
      const chanHtml = await chanRes.text()
      const m = chanHtml.match(/"thumbnails":\[{"url":"(https:\/\/yt3\.ggpht\.com\/[^"]+)"/)
      if (m) favicon = m[1].replace(/\\u0026/g, '&').split('=s')[0] + '=s88-c-k-c0x00ffffff-no-rj'
    } catch {}

    return {
      type: 'youtube',
      channelId,
      feedUrl,
      title: meta.title || `Chaîne YouTube`,
      description: 'Chaîne YouTube',
      favicon,
      emoji: '🎬',
      color: '#FF3B30',
      sampleItems: items.slice(0, 3),
    }
  } catch (err) {
    return { error: `Erreur YouTube : ${err.message}` }
  }
}

// ─── Détection RSS / site web ─────────────────────────────────────────────────

function looksLikeFeed(url) {
  return /\.(xml|rss|atom)(\?|$)/.test(url) ||
    /\/(feed|rss|atom)(\/|$|\?)/.test(url) ||
    url.includes('feeds.feedburner') ||
    url.includes('feeds.bbci.co.uk')
}

function looksLikeXml(text) {
  const t = text.trimStart()
  return t.startsWith('<?xml') || t.startsWith('<rss') || t.startsWith('<feed') || t.startsWith('<atom')
}

async function detectFeedDirect(feedUrl) {
  try {
    const res = await fetch(feedUrl, { headers: FEED_HEADERS })
    if (!res.ok) return { error: `Flux inaccessible (HTTP ${res.status})` }

    const xml = await res.text()
    if (!looksLikeXml(xml)) return { error: 'Le contenu retourné n\'est pas un flux RSS valide' }

    const items = parseXml(xml)
    const meta  = parseFeedMeta(xml)
    const base  = new URL(feedUrl)

    return {
      type: 'rss',
      feedUrl,
      title: meta.title || base.hostname,
      description: meta.description || '',
      favicon: `${base.origin}/favicon.ico`,
      emoji: '📰',
      color: null,
      sampleItems: items.slice(0, 3),
    }
  } catch (err) {
    return { error: `Flux inaccessible : ${err.message}` }
  }
}

async function detectFromWebsite(siteUrl) {
  try {
    const res = await fetch(siteUrl, { headers: WEB_HEADERS })
    if (!res.ok) return { error: `Site inaccessible (HTTP ${res.status})` }

    const html = await res.text()

    // Cherche <link rel="alternate" type="application/rss+xml"> (guillemets simples ou doubles)
    const feedLinkRe = /<link[^>]+type=["']application\/(rss|atom)\+xml["'][^>]*href=["']([^"']+)["']/gi
    const altLinkRe  = /<link[^>]+href=["']([^"']+)["'][^>]*type=["']application\/(rss|atom)\+xml["']/gi

    const feedLinks = [
      ...[...html.matchAll(feedLinkRe)].map(m => m[2]),
      ...[...html.matchAll(altLinkRe)].map(m => m[1]),
    ]

    let feedUrl = feedLinks[0] ?? null

    if (feedUrl) {
      if (!feedUrl.startsWith('http')) feedUrl = new URL(feedUrl, siteUrl).href
      return detectFeedDirect(feedUrl)
    }

    // Fallback : chemins courants
    const base = new URL(siteUrl)
    const candidates = ['/feed', '/feed.xml', '/rss', '/rss.xml', '/atom.xml', '/index.xml', '/feed/atom']
    for (const path of candidates) {
      try {
        const testUrl = `${base.origin}${path}`
        const r = await fetch(testUrl, { headers: FEED_HEADERS })
        if (r.ok) {
          const text = await r.text()
          if (looksLikeXml(text)) return detectFeedDirect(testUrl)
        }
      } catch {}
    }

    return { error: 'Aucun flux RSS trouvé sur ce site. Essaie de coller directement l\'URL du flux RSS.' }
  } catch (err) {
    return { error: `Site inaccessible : ${err.message}` }
  }
}

// ─── Métadonnées page web ─────────────────────────────────────────────────────

async function fetchPageMeta(url) {
  const res = await fetch(url, { headers: WEB_HEADERS })
  const html = await res.text()
  const base = new URL(url)

  const getMeta = (names) => {
    for (const name of names) {
      const m = html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i'))
           || html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${name}["']`, 'i'))
      if (m) return decodeHtml(m[1])
    }
    return null
  }

  return {
    title:       getMeta(['og:title', 'twitter:title']) || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '',
    description: getMeta(['og:description', 'twitter:description', 'description']) || '',
    image:       getMeta(['og:image', 'twitter:image']) || null,
    favicon:     `${base.origin}/favicon.ico`,
    url,
  }
}

// ─── Parsing XML ──────────────────────────────────────────────────────────────

function parseXml(xml) {
  if (xml.includes('<entry')) return parseAtom(xml)
  return parseRss2(xml)
}

function parseRss2(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, block]) => {
    const thumbnail =
      extractAttr(block, 'media:thumbnail', 'url') ||
      extractAttr(block, 'enclosure', 'url')       ||
      extractFirstImg(extractCdata(block, 'description')) ||
      null

    return {
      title:       decodeHtml(extractCdata(block, 'title')),
      link:        (extractTag(block, 'link') || extractTag(block, 'guid')).replace(/\s/g, ''),
      pubDate:     toIso(extractTag(block, 'pubDate')),
      description: decodeHtml(stripHtml(extractCdata(block, 'description'))).slice(0, 280),
      thumbnail,
    }
  }).filter(i => i.title && i.link)
}

function parseAtom(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, block]) => {
    const link      = block.match(/<link[^>]+href="([^"]+)"/)?.[1] || ''
    const thumbnail = extractAttr(block, 'media:thumbnail', 'url') || null

    return {
      title:       decodeHtml(extractCdata(block, 'title')),
      link,
      pubDate:     toIso(extractTag(block, 'published') || extractTag(block, 'updated')),
      description: decodeHtml(stripHtml(extractCdata(block, 'content') || extractCdata(block, 'summary'))).slice(0, 280),
      thumbnail,
    }
  }).filter(i => i.title && i.link)
}

function parseFeedMeta(xml) {
  const clean = xml
    .replace(/<item>[\s\S]*?<\/item>/g, '')
    .replace(/<entry>[\s\S]*?<\/entry>/g, '')
  return {
    title:       decodeHtml(extractCdata(clean, 'title')),
    description: decodeHtml(extractCdata(clean, 'description') || extractCdata(clean, 'subtitle')),
  }
}

// ─── Helpers XML ──────────────────────────────────────────────────────────────

function extractTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'))
  return m ? m[1].trim() : ''
}

function extractCdata(xml, tag) {
  return extractTag(xml, tag).replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim()
}

function extractAttr(xml, tag, attr) {
  const m = xml.match(new RegExp(`<${tag}[^>]+${attr}="([^"]+)"`, 'i'))
  return m ? m[1] : null
}

function extractFirstImg(html) {
  const m = html.match(/<img[^>]+src="([^"]+\.(?:jpg|jpeg|png|webp|gif))"/)
  return m ? m[1] : null
}

function stripHtml(str) {
  return str.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function decodeHtml(str) {
  return (str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim()
}

function toIso(str) {
  if (!str) return null
  try { return new Date(str).toISOString() } catch { return null }
}

// ─── KV cache ─────────────────────────────────────────────────────────────────

async function kvGet(env, key) {
  if (!env?.SIGNAL_KV) return null
  try { return await env.SIGNAL_KV.get(key, 'json') } catch { return null }
}

async function kvSet(env, key, value, ttl) {
  if (!env?.SIGNAL_KV) return
  try { await env.SIGNAL_KV.put(key, JSON.stringify(value), { expirationTtl: ttl }) } catch {}
}

// ─── Response ─────────────────────────────────────────────────────────────────

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
