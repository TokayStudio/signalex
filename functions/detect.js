const WORKER = 'https://signal-worker.tokaytokaystudio.workers.dev'

export async function onRequest(context) {
  const url = new URL(context.request.url)
  if (context.request.method === 'OPTIONS') {
    return new Response(null, { headers: cors() })
  }
  try {
    const res = await fetch(`${WORKER}/detect${url.search}`)
    const data = await res.text()
    return new Response(data, { status: res.status, headers: { ...cors(), 'Content-Type': 'application/json' } })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 502, headers: { ...cors(), 'Content-Type': 'application/json' } })
  }
}

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
}
