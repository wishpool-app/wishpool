// 币安 API 中继：Vercel Edge Function 转发，绕过 Cloudflare 出口IP被封
// 部署到 Vercel 后得到 https://xxx.vercel.app/api/proxy?url=<目标URL>
export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors() });
  const url = new URL(req.url);
  const target = url.searchParams.get('url');
  const apikey = req.headers.get('x-mbx-apikey') || '';
  if (!target) return json({ error: 'missing url' }, 400);

  let dest;
  try { dest = new URL(target); } catch (e) { return json({ error: 'bad url' }, 400); }
  // 安全白名单：只转发到币安/gate官方域名，防止被当开放代理滥用
  const allowed = ['fapi.binance.com', 'api.binance.com', 'data-api.binance.vision', 'api.gateio.ws'];
  if (!allowed.includes(dest.hostname)) return json({ error: 'host not allowed' }, 403);
  // 转发时保留原始查询串（含签名 signature/timestamp）
  const destUrl = target;

  try {
    const headers = {};
    if (apikey) headers['X-MBX-APIKEY'] = apikey;
    const r = await fetch(destUrl, {
      method: req.method,
      headers,
      body: req.method === 'POST' ? await req.text() : undefined,
    });
    const txt = await r.text();
    return new Response(txt, {
      status: r.status,
      headers: { ...cors(), 'Content-Type': r.headers.get('content-type') || 'application/json' },
    });
  } catch (e) {
    return json({ error: String(e.message || e) }, 502);
  }
}
function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-MBX-APIKEY',
  };
}
function json(o, status = 200) {
  return new Response(JSON.stringify(o), { status, headers: { ...cors(), 'Content-Type': 'application/json' } });
}
