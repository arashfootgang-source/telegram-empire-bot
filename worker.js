/**
 * Telegram Empire & Group Manager Bot — Cloudflare Workers 24/7 Free Edition
 * Includes: Group Locks & Moderation, Nicknames, Bulk Purge, World Currencies (Toman),
 *           .هوش AI with Web Search + Learning + Roast/Normal Tone, Economy & Empire Game,
 *           Custom Rules Builder, and Password-Protected Clean Web Admin Panel.
 */

const LOCK_DEFS = {
  group: "قفل کل گروه",
  link: "لینک و سایت",
  username: "آیدی (@)",
  hashtag: "هشتگ (#)",
  forward: "فوروارد",
  photo: "عکس",
  video: "ویدیو",
  gif: "گیف",
  sticker: "استیکر",
  voice: "ویس",
  profanity: "فحش و کلمات بد",
  service: "پیام ورود/خروج",
};

const LOCK_ALIASES = {
  "گروه": "group", "چت": "group", "لینک": "link", "تبلیغات": "link",
  "آیدی": "username", "ایدی": "username", "تگ": "username", "هشتگ": "hashtag",
  "فوروارد": "forward", "فروارد": "forward", "عکس": "photo", "ویدیو": "video",
  "گیف": "gif", "استیکر": "sticker", "ویس": "voice", "فحش": "profanity",
  "سرویس": "service",
};

const DEFAULT_LOCKS = {
  group: false, link: true, username: false, hashtag: false, forward: false,
  photo: false, video: false, gif: false, sticker: false, voice: false,
  profanity: true, service: true,
};

const BAD_WORDS = ["کیر", "کص", "کون", "جنده", "حرومزاده", "حرامزاده", "پدرسگ", "دیوث", "بیشرف", "fuck", "bitch"];

const CRYPTO_MAP = {
  btc: ["bitcoin", "بیت‌کوین (BTC)"], "بیتکوین": ["bitcoin", "بیت‌کوین (BTC)"], "بیت کوین": ["bitcoin", "بیت‌کوین (BTC)"],
  eth: ["ethereum", "اتریوم (ETH)"], "اتریوم": ["ethereum", "اتریوم (ETH)"],
  usdt: ["tether", "تتر (USDT)"], "تتر": ["tether", "تتر (USDT)"],
  ton: ["the-open-network", "تون‌کوین (TON)"], "تون": ["the-open-network", "تون‌کوین (TON)"],
  sol: ["solana", "سولانا (SOL)"], "سولانا": ["solana", "سولانا (SOL)"],
  bnb: ["binancecoin", "بایننس (BNB)"], xrp: ["ripple", "ریپل (XRP)"], "ریپل": ["ripple", "ریپل (XRP)"],
  doge: ["dogecoin", "دوج‌کوین (DOGE)"], "دوج": ["dogecoin", "دوج‌کوین (DOGE)"],
  trx: ["tron", "ترون (TRX)"], "ترون": ["tron", "ترون (TRX)"],
  not: ["notcoin", "نات‌کوین (NOT)"], "نات": ["notcoin", "نات‌کوین (NOT)"],
  hmstr: ["hamster-kombat", "همستر (HMSTR)"], "همستر": ["hamster-kombat", "همستر (HMSTR)"],
  dogs: ["dogs-2", "داگز (DOGS)"], "داگز": ["dogs-2", "داگز (DOGS)"],
  pepe: ["pepe", "پپه (PEPE)"], "پپه": ["pepe", "پپه (PEPE)"],
  gold: ["pax-gold", "طلای جهانی (اونس)"], "طلا": ["pax-gold", "طلای جهانی (اونس)"],
};

const FIAT_MAP = {
  usd: ["USD", "🇺🇸 دلار آمریکا"], "دلار": ["USD", "🇺🇸 دلار آمریکا"],
  eur: ["EUR", "🇪🇺 یورو"], "یورو": ["EUR", "🇪🇺 یورو"],
  gbp: ["GBP", "🇬🇧 پوند انگلیس"], "پوند": ["GBP", "🇬🇧 پوند انگلیس"],
  aed: ["AED", "🇦🇪 درهم امارات"], "درهم": ["AED", "🇦🇪 درهم امارات"],
  try: ["TRY", "🇹🇷 لیر ترکیه"], "لیر": ["TRY", "🇹🇷 لیر ترکیه"],
  cad: ["CAD", "🇨🇦 دلار کانادا"], "دلار کانادا": ["CAD", "🇨🇦 دلار کانادا"],
  aud: ["AUD", "🇦🇺 دلار استرالیا"], "دلار استرالیا": ["AUD", "🇦🇺 دلار استرالیا"],
  chf: ["CHF", "🇨🇭 فرانک سوئیس"], "فرانک": ["CHF", "🇨🇭 فرانک سوئیس"],
  cny: ["CNY", "🇨🇳 یوان چین"], "یوان": ["CNY", "🇨🇳 یوان چین"],
  jpy: ["JPY", "🇯🇵 ین ژاپن"], "ین": ["JPY", "🇯🇵 ین ژاپن"],
  rub: ["RUB", "🇷🇺 روبل روسیه"], "روبل": ["RUB", "🇷🇺 روبل روسیه"],
  sar: ["SAR", "🇸🇦 ریال عربستان"], "ریال عربستان": ["SAR", "🇸🇦 ریال عربستان"],
  qar: ["QAR", "🇶🇦 ریال قطر"], omr: ["OMR", "🇴🇲 ریال عمان"],
  kwd: ["KWD", "🇰🇼 دینار کویت"], iqd: ["IQD", "🇮🇶 دینار عراق"], "دینار": ["IQD", "🇮🇶 دینار عراق"],
  afn: ["AFN", "🇦🇫 افغانی"], "افغانی": ["AFN", "🇦🇫 افغانی"],
  gel: ["GEL", "🇬🇪 لاری گرجستان"], "لاری": ["GEL", "🇬🇪 لاری گرجستان"],
  azn: ["AZN", "🇦🇿 منات آذربایجان"], "منات": ["AZN", "🇦🇿 منات آذربایجان"],
  amd: ["AMD", "🇦🇲 درام ارمنستان"], "درام": ["AMD", "🇦🇲 درام ارمنستان"],
  inr: ["INR", "🇮🇳 روپیه هند"], krw: ["KRW", "🇰🇷 وون کره"],
  myr: ["MYR", "🇲🇾 رینگیت مالزی"], thb: ["THB", "🇹🇭 بات تایلند"],
  sek: ["SEK", "🇸🇪 کرون سوئد"], pln: ["PLN", "🇵🇱 زلوتی لهستان"],
  brl: ["BRL", "🇧🇷 رئال برزیل"], mxn: ["MXN", "🇲🇽 پزو مکزیک"],
};

const BUILDINGS = {
  house: { name: "🏠 کلبه مسکونی", alias: ["خانه", "کلبه", "خونه"], baseCost: 120, coinsH: 40, resH: 0 },
  mine: { name: "⛏ معدن طلا", alias: ["معدن", "طلا"], baseCost: 220, coinsH: 75, resH: 30 },
  castle: { name: "🏰 قلعه دفاعی", alias: ["قلعه", "دیوار"], baseCost: 250, coinsH: 0, def: 90 },
};

// In-memory fallback if KV isn't bound yet
const MEM_STORE = new Map();

async function kvGet(env, key, fallback = null) {
  if (env.BOT_KV) {
    const raw = await env.BOT_KV.get(key);
    return raw ? JSON.parse(raw) : fallback;
  }
  return MEM_STORE.has(key) ? JSON.parse(MEM_STORE.get(key)) : fallback;
}

async function kvSet(env, key, val) {
  const s = JSON.stringify(val);
  if (env.BOT_KV) await env.BOT_KV.put(key, s);
  else MEM_STORE.set(key, s);
}

// ==================== Helpers ====================
function normFa(text) {
  return String(text || "")
    .replace(/ي/g, "ی").replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .trim();
}

function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mention(uid, name) {
  return `<a href="tg://user?id=${uid}">${esc(name || "User")}</a>`;
}

function getAdmins(env) {
  return String(env.ADMIN_IDS || "").split(",").map((x) => Number(x.trim())).filter(Boolean);
}

async function tg(env, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  return res.json().catch(() => ({ ok: false }));
}

async function sendMsg(env, chatId, text, extra = {}) {
  return tg(env, "sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
}

async function isGroupAdmin(env, chatId, userId) {
  if (getAdmins(env).includes(Number(userId))) return true;
  const res = await tg(env, "getChatMember", { chat_id: chatId, user_id: userId });
  return res.ok && ["creator", "administrator"].includes(res.result?.status);
}

async function getGroup(env, chatId, title = "") {
  let g = await kvGet(env, `grp:${chatId}`);
  if (!g) {
    g = {
      chat_id: chatId,
      title: title || String(chatId),
      locks: { ...DEFAULT_LOCKS },
      filters: [],
      bot_tone: "normal",
      welcome_enabled: true,
      welcome_text: "👋 سلام {name} عزیز! به گروه <b>{group}</b> خوش آمدید.",
      rules_text: "📜 قوانین گروه هنوز تنظیم نشده است.",
      warn_limit: 3,
    };
    await kvSet(env, `grp:${chatId}`, g);
    const idx = await kvGet(env, "groups_index", []);
    if (!idx.some((x) => x.chat_id === chatId)) {
      idx.unshift({ chat_id: chatId, title: g.title });
      await kvSet(env, "groups_index", idx.slice(0, 50));
    }
  } else if (title && g.title !== title) {
    g.title = title;
    await kvSet(env, `grp:${chatId}`, g);
  }
  return g;
}

async function getMembersMap(env, chatId) {
  return kvGet(env, `mems:${chatId}`, {});
}

async function upsertMember(env, chatId, uid, fullName, incMsg = false) {
  const map = await getMembersMap(env, chatId);
  let m = map[uid];
  if (!m) {
    m = {
      user_id: uid, full_name: fullName || "User", nickname: "", coins: 100,
      msg_count: 0, warns: 0, is_vip: false, last_daily: 0,
      city: { house: 1, mine: 0, castle: 1, soldiers: 3, last_harvest: Date.now(), trophies: 0 },
    };
  }
  m.full_name = fullName || m.full_name;
  if (incMsg) { m.msg_count += 1; m.coins += 2; }
  map[uid] = m;
  await kvSet(env, `mems:${chatId}`, map);
  return { m, map };
}

// ==================== Live Currencies (Toman + Decimals) ====================
async function getUsdtToman() {
  try {
    const r = await fetch("https://api.tetherland.com/currencies");
    if (r.ok) {
      const d = await r.json();
      const p = Number(d?.data?.currencies?.USDT?.price);
      if (p > 10000) return Math.round(p);
    }
  } catch {}
  try {
    const r = await fetch("https://api.nobitex.ir/v3/orderbook/USDTIRT");
    if (r.ok) {
      const d = await r.json();
      const p = Number(d?.lastTradePrice) / 10;
      if (p > 10000) return Math.round(p);
    }
  } catch {}
  try {
    const r = await fetch("https://api.wallex.ir/v1/markets");
    if (r.ok) {
      const d = await r.json();
      const p = Number(d?.result?.symbols?.USDTTMN?.stats?.lastPrice);
      if (p > 10000) return Math.round(p);
    }
  } catch {}
  return 0;
}

function parseCurrencyQuery(text) {
  let q = normFa(text).toLowerCase().replace(/^[/!#]/, "").trim();
  for (const p of ["قیمت ", "ارز ", "نرخ ", "تبدیل ", "price "]) {
    if (q.startsWith(p)) { q = q.slice(p.length).trim(); break; }
  }
  const hasAsset = (a) => Boolean(CRYPTO_MAP[a] || FIAT_MAP[a]);
  if (hasAsset(q)) return { amount: 1, key: q };
  const m1 = q.match(/^(\d+(?:[.,/]\d+)?)\s+(.+)$/);
  if (m1 && hasAsset(m1[2].trim())) return { amount: parseFloat(m1[1].replace(/[,/]/g, ".")), key: m1[2].trim() };
  const m2 = q.match(/^(.+?)\s+(\d+(?:[.,/]\d+)?)$/);
  if (m2 && hasAsset(m2[1].trim())) return { amount: parseFloat(m2[2].replace(/[,/]/g, ".")), key: m2[1].trim() };
  return null;
}

async function fetchAssetPrice(key) {
  const usdtToman = await getUsdtToman();
  if (FIAT_MAP[key]) {
    const [iso, label] = FIAT_MAP[key];
    let usd = 1;
    if (iso !== "USD") {
      const r = await fetch("https://open.er-api.com/v6/latest/USD");
      if (!r.ok) return null;
      const d = await r.json();
      const rate = Number(d?.rates?.[iso]);
      if (!rate) return null;
      usd = 1 / rate;
    }
    return { kind: "fiat", label, usd, change: 0, toman: usdtToman ? Math.round(usd * usdtToman) : 0 };
  }
  if (CRYPTO_MAP[key]) {
    const [cgId, label] = CRYPTO_MAP[key];
    if (cgId === "tether") return { kind: "crypto", label, usd: 1, change: 0, toman: usdtToman };
    const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${cgId}&vs_currencies=usd&include_24hr_change=true`);
    if (!r.ok) return null;
    const d = await r.json();
    const usd = Number(d?.[cgId]?.usd);
    if (!usd) return null;
    const chg = Number(d?.[cgId]?.usd_24h_change || 0);
    return { kind: "crypto", label, usd, change: chg, toman: usdtToman ? Math.round(usd * usdtToman) : 0 };
  }
  return null;
}

function fmtUsd(v) { return "$" + Number(v).toLocaleString("en-US", { maximumFractionDigits: v >= 100 ? 3 : 5 }); }
function fmtToman(v) { return Math.round(v).toLocaleString("en-US") + " تومان"; }

// ==================== Local .هوش AI + Web Search & Learning ====================
async function webSearchAndSummarize(query) {
  const clean = normFa(query).replace(/\b(چیست|چیه|کیست|کیه|توضیح بده|کجاست|what is|who is)\b/gi, "").replace(/[؟?!]/g, "").trim();
  if (clean.length < 2) return null;
  for (const lang of ["fa", "en"]) {
    try {
      const sRes = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(clean)}&srlimit=1&utf8=1&format=json`);
      if (!sRes.ok) continue;
      const sData = await sRes.json();
      const title = sData?.query?.search?.[0]?.title;
      if (!title) continue;
      const sumRes = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
      if (!sumRes.ok) continue;
      const sumData = await sumRes.json();
      const ext = String(sumData?.extract || "").trim();
      if (ext.length >= 30) {
        return { title, summary: ext.slice(0, 360) + (ext.length > 360 ? "..." : ""), source: lang === "fa" ? "ویکی‌پدیای فارسی" : "ویکی‌پدیا" };
      }
    } catch {}
  }
  return null;
}

function rephrase(title, summary, tone) {
  let txt = summary
    .replace(" است.", Math.random() < 0.5 ? " می‌باشد." : " هست.")
    .replace(" بسیار ", " خیلی ")
    .replace(" اما ", " ولی ");
  const intros = tone === "roast"
    ? [`باشه بذار برات بگم دیگه هی نپرسی — <b>${esc(title)}</b>:`, `اینو همه بلدن ولی چشم، خلاصه <b>${esc(title)}</b>:`]
    : [`به زبان ساده درباره <b>${esc(title)}</b>:`, `طبق چیزی که یاد گرفتم، <b>${esc(title)}</b>:`, `خلاصه‌اش درباره <b>${esc(title)}</b>:`];
  return `🧠 ${intros[Math.floor(Math.random() * intros.length)]}\n\n${esc(txt)}`;
}

async function tinyAiReply(env, prompt, userName, tone = "normal") {
  const p = normFa(prompt).toLowerCase();
  const name = (userName || "رفیق").split(" ")[0];
  if (!p) return `جانم ${esc(name)}؟ بعد از <code>.هوش</code> سوالت رو بنویس!`;

  // Percentage: "20 درصد 500000"
  const mp = p.match(/(\d+(?:\.\d+)?)\s*(?:درصد|%)\s*(?:از\s*)?(\d+(?:\.\d+)?)/);
  if (mp) return `🧮 ${mp[1]}٪ از ${mp[2]} = <b>${((parseFloat(mp[1]) / 100) * parseFloat(mp[2])).toLocaleString("en-US")}</b>`;

  // Safe basic math
  const mathStr = p.replace(/ضربدر|×/g, "*").replace(/تقسیم بر|÷/g, "/").replace(/بعلاوه|به علاوه/g, "+").replace(/منهای/g, "-");
  if (/^[0-9.\s+\-*/()]+$/.test(mathStr) && /[+\-*/]/.test(mathStr)) {
    try {
      const val = Function(`"use strict"; return (${mathStr});`)();
      if (Number.isFinite(val)) return `🧮 حاصل: <b>${Number(val.toFixed(4)).toLocaleString("en-US")}</b>`;
    } catch {}
  }

  // Greetings / jokes
  if (/^(سلام|درود|های|hi|hello)/.test(p)) {
    return tone === "roast"
      ? `عه سلام ${esc(name)}! باز حوصله‌ات سر رفته اومدی سراغ من؟ 😏`
      : `سلام ${esc(name)} عزیز! 👋 چطور کمکت کنم؟`;
  }
  if (p.includes("جوک")) {
    return tone === "roast"
      ? "😏 بهترین جوک اینه که هر دوشنبه میگی «از فردا جدی برنامه‌ریزی می‌کنم!»"
      : "😂 یه برنامه‌نویس میره مغازه، زنش میگه یه شیر بخر اگه تخم‌مرغ داشت ۶ تا بخر؛ با ۶ تا شیر برمی‌گرده!";
  }

  // Check learned memory in KV
  const kb = await kvGet(env, "ai_learned", {});
  const cleanKey = p.replace(/\b(چیست|چیه|کیست|کیه|سرچ|جستجو)\b/g, "").replace(/[؟?!]/g, "").trim();
  if (kb[cleanKey] && !p.startsWith("سرچ ")) {
    return rephrase(kb[cleanKey].title, kb[cleanKey].summary, tone);
  }

  // Search Web & Learn!
  const found = await webSearchAndSummarize(p.replace(/^(سرچ|جستجو)\s+/, ""));
  if (found) {
    kb[cleanKey || found.title.toLowerCase()] = found;
    await kvSet(env, "ai_learned", kb);
    return `🌐 <b>${esc(found.title)}</b>\n\n${esc(found.summary)}\n\n✅ <i>از ${found.source} خلاصه کردم و یاد گرفتم!</i>`;
  }
  return tone === "roast"
    ? `این چی بود گفتی ${esc(name)}؟ 😏 حتی گوگل هم سر در نیاورد!`
    : `راستش اینو دقیق پیدا نکردم ${esc(name)}؛ یکم ساده‌تر بگو!`;
}

// ==================== Telegram Update Handler ====================
async function handleUpdate(env, update) {
  const msg = update.message;
  if (!msg || !msg.from || msg.from.is_bot) return;

  const chatId = msg.chat.id;
  const uid = msg.from.id;
  const fullName = `${msg.from.first_name || ""} ${msg.from.last_name || ""}`.trim() || "User";
  const isGroup = msg.chat.type === "group" || msg.chat.type === "supergroup";
  const text = (msg.text || msg.caption || "").trim();
  const norm = normFa(text);
  const cmd = norm.replace(/^[/!#]/, "").trim();

  // 1. Strict .هوش AI
  if (norm === ".هوش" || norm.startsWith(".هوش ") || norm.startsWith(".هوش\n")) {
    const grp = isGroup ? await getGroup(env, chatId, msg.chat.title) : null;
    const ans = await tinyAiReply(env, text.slice(4).trim(), fullName, grp?.bot_tone || "normal");
    await sendMsg(env, chatId, ans, { reply_to_message_id: msg.message_id });
    return;
  }

  // 2. Live World Currencies & Crypto (Toman + Decimals)
  if (["ارزها", "قیمت ارز", "ارز جهانی"].includes(cmd)) {
    const list = [];
    for (const k of ["usd", "eur", "gbp", "aed", "try", "btc", "eth", "ton", "sol", "gold"]) {
      const it = await fetchAssetPrice(k);
      if (it) list.push(`• <b>${it.label}</b>: ${it.toman ? fmtToman(it.toman) : fmtUsd(it.usd)} (${fmtUsd(it.usd)})`);
    }
    await sendMsg(env, chatId, `🌍 <b>نرخ لحظه‌ای ارزهای جهانی و کریپتو:</b>\n\n${list.join("\n")}\n\n💡 مثال اعشاری: <code>0.5 بیتکوین</code> | <code>2.5 یورو</code>`, { reply_to_message_id: msg.message_id });
    return;
  }
  const parsedCur = parseCurrencyQuery(text);
  if (parsedCur) {
    const it = await fetchAssetPrice(parsedCur.key);
    if (it) {
      const a = parsedCur.amount;
      let out = `💹 <b>${it.label}</b>${a !== 1 ? ` (مقدار: <b>${a}</b>)` : ""}\n\n`;
      if (it.toman) out += `🇮🇷 هر واحد: <b>${fmtToman(it.toman)}</b>\n`;
      out += `💵 نرخ جهانی: <b>${fmtUsd(it.usd)}</b>`;
      if (a !== 1) {
        out += `\n\n🧮 <b>ارزش کل ${a} واحد:</b>\n`;
        if (it.toman) out += `🇮🇷 به تومان: <b>${fmtToman(it.toman * a)}</b>\n`;
        out += `💵 به دلار: <b>${fmtUsd(it.usd * a)}</b>`;
      }
      await sendMsg(env, chatId, out, { reply_to_message_id: msg.message_id });
      return;
    }
  }

  if (!isGroup) {
    if (cmd === "start") {
      await sendMsg(env, chatId, `🛡 <b>سلام ${esc(fullName)}!</b>\nربات مدیریت گروه و بازی امپراتوری روی Cloudflare (۲۴ ساعته آنلاین) فعال است!\n\nمرا به گروه اضافه و ادمین کنید و بنویسید <code>راهنما</code>.`);
    }
    return;
  }

  const grp = await getGroup(env, chatId, msg.chat.title);
  const { m, map } = await upsertMember(env, chatId, uid, fullName, true);
  const isOwner = getAdmins(env).includes(uid);
  const isAdm = await isGroupAdmin(env, chatId, uid);

  // 3. Custom Rules (created in Web Admin Panel)
  const rules = await kvGet(env, "custom_rules", []);
  const matchedRule = rules.find((r) => {
    if (!r.enabled || (r.chat_id !== 0 && r.chat_id !== chatId)) return false;
    const t = normFa(r.trigger).toLowerCase();
    const s = norm.toLowerCase();
    if (r.match_type === "contains") return s.includes(t);
    if (r.match_type === "startswith") return s.startsWith(t);
    return s === t;
  });
  if (matchedRule) {
    if (matchedRule.perm === "owner" && !isOwner) return;
    if (matchedRule.perm === "admin" && !isAdm) return;
    const target = msg.reply_to_message?.from || msg.from;
    const rep = (matchedRule.reply || "").replace(/{name}/g, mention(target.id, target.first_name)).replace(/{group}/g, esc(grp.title));
    if (matchedRule.action === "reply_text" && rep) { await sendMsg(env, chatId, rep, { reply_to_message_id: msg.message_id }); return; }
    if (matchedRule.action === "delete") { await tg(env, "deleteMessage", { chat_id: chatId, message_id: msg.message_id }); return; }
    if (matchedRule.action === "ban") { await tg(env, "banChatMember", { chat_id: chatId, user_id: target.id }); await sendMsg(env, chatId, rep || `🚫 ${mention(target.id, target.first_name)} بن شد.`); return; }
    if (matchedRule.action === "mute_1h") { await tg(env, "restrictChatMember", { chat_id: chatId, user_id: target.id, permissions: { can_send_messages: false }, until_date: Math.floor(Date.now() / 1000) + 3600 }); await sendMsg(env, chatId, rep || `🔇 ${mention(target.id, target.first_name)} ۱ ساعت سکوت شد.`); return; }
    if (matchedRule.action === "give_coins") {
      const amt = Number(matchedRule.value || 100);
      if (map[target.id]) { map[target.id].coins += amt; await kvSet(env, `mems:${chatId}`, map); }
      await sendMsg(env, chatId, rep || `🪙 +${amt} سکه واریز شد!`);
      return;
    }
  }

  // 4. Owner Coins Control
  if (isOwner && (cmd.startsWith("افزایش موجودی ") || cmd.startsWith("دادن سکه "))) {
    const amt = Number(cmd.split(" ").pop());
    const target = msg.reply_to_message?.from || msg.from;
    if (amt > 0) {
      const { m: tm, map: tmap } = await upsertMember(env, chatId, target.id, target.first_name, false);
      tm.coins += amt;
      await kvSet(env, `mems:${chatId}`, tmap);
      await sendMsg(env, chatId, `👑 <b>+${amt.toLocaleString()} سکه</b> به ${mention(target.id, target.first_name)} اضافه شد! (موجودی: <b>${tm.coins.toLocaleString()}</b>)`);
      return;
    }
  }

  // 5. Moderation, Nicknames, Locks & Purge (Admins)
  if (isAdm) {
    if (cmd === "خاموش") { grp.locks.group = true; await kvSet(env, `grp:${chatId}`, grp); await sendMsg(env, chatId, "🔒 چت گروه قفل شد."); return; }
    if (cmd === "روشن") { grp.locks.group = false; await kvSet(env, `grp:${chatId}`, grp); await sendMsg(env, chatId, "🔓 چت گروه باز شد."); return; }
    if (cmd === "حالت کل کل") { grp.bot_tone = "roast"; await kvSet(env, `grp:${chatId}`, grp); await sendMsg(env, chatId, "😏 حالت کل‌کل فعال شد!"); return; }
    if (cmd === "حالت عادی") { grp.bot_tone = "normal"; await kvSet(env, `grp:${chatId}`, grp); await sendMsg(env, chatId, "✅ حالت عادی فعال شد."); return; }
    if (cmd.startsWith("قفل ") && LOCK_ALIASES[cmd.slice(4).trim()]) {
      const k = LOCK_ALIASES[cmd.slice(4).trim()];
      grp.locks[k] = true; await kvSet(env, `grp:${chatId}`, grp);
      await sendMsg(env, chatId, `🔒 <b>${LOCK_DEFS[k]}</b> قفل شد.`); return;
    }
    if (cmd.startsWith("باز کردن ") && LOCK_ALIASES[cmd.slice(9).trim()]) {
      const k = LOCK_ALIASES[cmd.slice(9).trim()];
      grp.locks[k] = false; await kvSet(env, `grp:${chatId}`, grp);
      await sendMsg(env, chatId, `🔓 <b>${LOCK_DEFS[k]}</b> باز شد.`); return;
    }
    if (cmd.startsWith("تنظیم لقب ") && msg.reply_to_message?.from) {
      const t = msg.reply_to_message.from;
      const nick = text.slice(text.indexOf("لقب") + 3).trim();
      const { m: tm, map: tmap } = await upsertMember(env, chatId, t.id, t.first_name, false);
      tm.nickname = nick; await kvSet(env, `mems:${chatId}`, tmap);
      await sendMsg(env, chatId, `🏷 لقب ${mention(t.id, t.first_name)} به <b>«${esc(nick)}»</b> تغییر یافت.`); return;
    }
    if (cmd === "بن" && msg.reply_to_message?.from) {
      const t = msg.reply_to_message.from;
      await tg(env, "banChatMember", { chat_id: chatId, user_id: t.id });
      await sendMsg(env, chatId, `🚫 ${mention(t.id, t.first_name)} بن شد.`); return;
    }
    if (cmd.startsWith("سکوت") && msg.reply_to_message?.from) {
      const t = msg.reply_to_message.from;
      const mins = Number((cmd.match(/\d+/) || [60])[0]);
      await tg(env, "restrictChatMember", { chat_id: chatId, user_id: t.id, permissions: { can_send_messages: false }, until_date: Math.floor(Date.now() / 1000) + mins * 60 });
      await sendMsg(env, chatId, `🔇 ${mention(t.id, t.first_name)} به مدت ${mins} دقیقه سکوت شد.`); return;
    }
    if (cmd.startsWith("پاکسازی ")) {
      const cnt = Math.min(50, Math.max(1, Number(cmd.split(" ")[1] || 10)));
      const ids = [];
      for (let i = Math.max(1, msg.message_id - cnt); i <= msg.message_id; i++) ids.push(i);
      await tg(env, "deleteMessages", { chat_id: chatId, message_ids: ids });
      await sendMsg(env, chatId, `🧹 ${ids.length} پیام پاکسازی شد.`); return;
    }
  }

  // 6. Profile, Economy & Empire Game
  if (["من", "پروفایل"].includes(cmd)) {
    await sendMsg(env, chatId, `🪪 <b>پروفایل ${mention(uid, fullName)}</b>\n🏷 لقب: <b>${esc(m.nickname || "ندارد")}</b>\n🪙 سکه: <b>${m.coins.toLocaleString()}</b>\n💬 پیام‌ها: <b>${m.msg_count}</b>\n🏆 کاپ: <b>${m.city.trophies}</b>`, { reply_to_message_id: msg.message_id });
    return;
  }
  if (["بازی", "شهر من", "امپراتوری"].includes(cmd)) {
    const c = m.city;
    const hrs = Math.min(24, (Date.now() - c.last_harvest) / 3600000);
    const incH = c.house * 40 + c.mine * 75;
    const pending = Math.floor(incH * hrs);
    await sendMsg(env, chatId, `👑 <b>امپراتوری ${esc(fullName)}</b>\n🪙 سکه: <b>${m.coins.toLocaleString()}</b> | 🏆 کاپ: <b>${c.trophies}</b>\n🏠 خانه: Lv.${c.house} | ⛏ معدن: Lv.${c.mine} | 🏰 قلعه: Lv.${c.castle}\n⚔️ سربازها: <b>${c.soldiers}</b>\n📈 درآمد ساعتی: <b>+${incH} 🪙</b> | آماده برداشت: <b>${pending} 🪙</b>\n\n💡 دستورات: <code>برداشت</code> | <code>ساخت خانه</code> | <code>ساخت معدن</code> | <code>ساخت قلعه</code> | <code>استخدام سرباز 5</code> | <code>حمله</code> (ریپلای)`, { reply_to_message_id: msg.message_id });
    return;
  }
  if (cmd === "برداشت") {
    const c = m.city;
    const hrs = Math.min(24, (Date.now() - c.last_harvest) / 3600000);
    const gain = Math.floor((c.house * 40 + c.mine * 75) * hrs);
    if (gain <= 0) { await sendMsg(env, chatId, "⏳ هنوز درآمدی جمع نشده!", { reply_to_message_id: msg.message_id }); return; }
    m.coins += gain; c.last_harvest = Date.now();
    await kvSet(env, `mems:${chatId}`, map);
    await sendMsg(env, chatId, `💰 <b>+${gain.toLocaleString()} سکه</b> از درآمد شهر برداشت شد! (کل: ${m.coins.toLocaleString()})`, { reply_to_message_id: msg.message_id });
    return;
  }
  if (cmd.startsWith("ساخت ") || cmd.startsWith("ارتقا ")) {
    const w = cmd.split(" ").slice(1).join(" ");
    const bKey = Object.keys(BUILDINGS).find((k) => k === w || BUILDINGS[k].alias.includes(w));
    if (bKey) {
      const lvl = m.city[bKey] || 0;
      const cost = Math.round(BUILDINGS[bKey].baseCost * Math.pow(1.6, lvl));
      if (m.coins < cost) { await sendMsg(env, chatId, `❌ سکه کافی نیست! نیاز: <b>${cost.toLocaleString()} 🪙</b>`); return; }
      m.coins -= cost; m.city[bKey] = lvl + 1;
      await kvSet(env, `mems:${chatId}`, map);
      await sendMsg(env, chatId, `🎉 ${BUILDINGS[bKey].name} به <b>لول ${lvl + 1}</b> ارتقا یافت!`); return;
    }
  }
  if (cmd.startsWith("استخدام سرباز")) {
    const cnt = Math.min(50, Math.max(1, Number((cmd.match(/\d+/) || [1])[0])));
    const cost = cnt * 60;
    if (m.coins < cost) { await sendMsg(env, chatId, `❌ نیاز به ${cost.toLocaleString()} سکه دارید.`); return; }
    m.coins -= cost; m.city.soldiers += cnt;
    await kvSet(env, `mems:${chatId}`, map);
    await sendMsg(env, chatId, `⚔️ ${cnt} سرباز استخدام شد! (کل ارتش: ${m.city.soldiers})`); return;
  }
  if (cmd === "حمله" && msg.reply_to_message?.from) {
    const t = msg.reply_to_message.from;
    if (t.id === uid) return;
    const { m: dm, map: dmap } = await upsertMember(env, chatId, t.id, t.first_name, false);
    const atk = m.city.soldiers * 15 * (0.85 + Math.random() * 0.3);
    const def = (dm.city.soldiers * 14 + dm.city.castle * 90) * (0.85 + Math.random() * 0.3);
    if (atk > def) {
      const loot = Math.floor(dm.coins * 0.2);
      dmap[t.id].coins -= loot; dmap[uid].coins += loot; dmap[uid].city.trophies += 25;
      await kvSet(env, `mems:${chatId}`, dmap);
      await sendMsg(env, chatId, `🏆 ${mention(uid, fullName)} پیروز شد و <b>${loot.toLocaleString()} 🪙</b> غارت کرد!`);
    } else {
      dmap[uid].city.soldiers = Math.max(0, Math.floor(dmap[uid].city.soldiers * 0.75));
      await kvSet(env, `mems:${chatId}`, dmap);
      await sendMsg(env, chatId, `🛡 دفاع ${mention(t.id, t.first_name)} موفق بود و مهاجم شکست خورد!`);
    }
    return;
  }
  if (cmd === "راهنما") {
    await sendMsg(env, chatId, "📖 <b>دستورات اصلی (نسخه ۲۴ ساعته ابری):</b>\n• <code>.هوش سوال</code> — هوش مصنوعی با سرچ وب و یادگیری\n• <code>0.5 بیتکوین</code> | <code>2.5 یورو</code> | <code>ارزها</code> — نرخ لحظه‌ای به تومان\n• <code>بازی</code> | <code>برداشت</code> | <code>ساخت خانه</code> | <code>ساخت معدن</code> | <code>استخدام سرباز 5</code> | <code>حمله</code>\n• <code>پروفایل</code> | <code>تنظیم لقب</code> | <code>بن</code> | <code>سکوت 30</code> | <code>پاکسازی 20</code> | <code>قفل لینک</code> | <code>حالت کل کل</code>");
    return;
  }

  // 7. Anti-Spam Locks Enforcement (Non-Admins & Non-VIP)
  if (!isAdm && !m.is_vip) {
    const l = grp.locks;
    const low = text.toLowerCase();
    const violated =
      l.group ||
      (l.link && /(https?:\/\/|t\.me\/|www\.|\.(ir|com|net|org))/i.test(text)) ||
      (l.username && /@[a-z0-9_]{3,}/i.test(text)) ||
      (l.hashtag && /#\S+/.test(text)) ||
      (l.forward && Boolean(msg.forward_origin || msg.forward_from)) ||
      (l.photo && Boolean(msg.photo)) ||
      (l.video && Boolean(msg.video)) ||
      (l.gif && Boolean(msg.animation)) ||
      (l.sticker && Boolean(msg.sticker)) ||
      (l.voice && Boolean(msg.voice)) ||
      (l.profanity && BAD_WORDS.some((w) => low.includes(w))) ||
      (grp.filters || []).some((w) => w && low.includes(w));
    if (violated) {
      await tg(env, "deleteMessage", { chat_id: chatId, message_id: msg.message_id });
    }
  }
}

// ==================== Auth & Password-Protected Web Admin Panel ====================
async function signToken(secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("panel-auth-v1"));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function isAuthed(req, env) {
  const pwd = env.WEB_PASSWORD || "";
  if (!pwd) return true;
  const cookie = req.headers.get("Cookie") || "";
  const m = cookie.match(/cf_panel=([a-f0-9]+)/);
  if (!m) return false;
  return m[1] === (await signToken(pwd));
}

const LOGIN_HTML = `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ورود به پنل مدیریت</title>
<style>*{box-sizing:border-box;font-family:Tahoma,sans-serif}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f6f8;color:#101828;padding:16px}.box{width:100%;max-width:360px;background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:26px}h2{margin:0 0 8px;font-size:18px}p{margin:0 0 16px;font-size:13px;color:#667085}input{width:100%;padding:10px;border:1px solid #d0d5dd;border-radius:8px;margin-bottom:12px}button{width:100%;padding:10px;border:none;border-radius:8px;background:#0f766e;color:#fff;font-weight:700;cursor:pointer}.err{color:#d92d20;font-size:12px;margin-bottom:10px;display:none}</style></head>
<body><div class="box"><h2>ورود به پنل مدیریت ربات</h2><p>رمز عبور مدیریت را وارد کنید.</p><div id="err" class="err">رمز عبور اشتباه است.</div>
<input id="pwd" type="password" placeholder="رمز عبور..." onkeydown="if(event.key==='Enter')go()"><button onclick="go()">ورود</button></div>
<script>async function go(){const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:document.getElementById('pwd').value})});if(r.ok)location.href='/';else document.getElementById('err').style.display='block';}</script></body></html>`;

const PANEL_HTML = `<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>سامانه مدیریت ربات</title>
<style>:root{--bg:#f5f6f8;--s:#fff;--b:#e4e7ec;--t:#101828;--m:#667085;--brand:#0f766e}*{box-sizing:border-box;font-family:Tahoma,sans-serif}body{margin:0;background:var(--bg);color:var(--t);font-size:14px}
header{background:var(--s);border-bottom:1px solid var(--b);padding:14px 22px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.wrap{max-width:1100px;margin:20px auto;padding:0 16px}.card{background:var(--s);border:1px solid var(--b);border-radius:10px;padding:18px;margin-bottom:16px}
h3{margin:0 0 12px;font-size:15px}select,input,textarea{border:1px solid #d0d5dd;border-radius:8px;padding:8px 10px;font-size:13px;background:#fff}
.btn{background:var(--brand);color:#fff;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:13px}.btn-o{background:#fff;color:var(--t);border:1px solid #d0d5dd}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.lock{border:1px solid var(--b);border-radius:8px;padding:9px 12px;display:flex;justify-content:space-between;cursor:pointer}.lock.on{border-color:#0f766e;background:#f0fdfa}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:right;padding:8px;border-bottom:1px solid var(--b)}</style></head>
<body><header><strong>سامانه مدیریت ربات (آنلاین ۲۴ ساعته)</strong><div style="display:flex;gap:8px;align-items:center">
<select id="gsel" onchange="loadG()"></select><button class="btn" onclick="setWh()">اتصال وب‌هوک تلگرام</button>
<button class="btn btn-o" onclick="fetch('/api/logout',{method:'POST'}).then(()=>location.href='/login')">خروج</button></div></header>
<div class="wrap">
<div class="card"><h3>ارسال پیام مستقیم به گروه</h3><div style="display:flex;gap:8px"><input id="qmsg" style="flex:1" placeholder="متن پیام..."><button class="btn" onclick="sendG()">ارسال</button></div></div>
<div class="card"><h3>قفل‌های گروه (کلیک کنید)</h3><div id="locks" class="grid"></div></div>
<div class="card"><h3>تعریف دستور سفارشی (پاسخ متنی، بن، سکوت، سکه)</h3>
<div class="grid"><input id="rt" placeholder="کلمه ماشه"><select id="rm"><option value="exact">دقیق</option><option value="contains">شامل</option></select>
<select id="rp"><option value="all">همه</option><option value="admin">ادمین</option><option value="owner">مالک</option></select>
<select id="ra"><option value="reply_text">پاسخ متنی</option><option value="ban">بن</option><option value="mute_1h">سکوت ۱س</option><option value="delete">حذف</option><option value="give_coins">دادن سکه</option></select>
<input id="rr" placeholder="متن پاسخ یا مقدار سکه"><button class="btn" onclick="addR()">افزودن</button></div>
<table style="margin-top:12px"><thead><tr><th>کلمه</th><th>عمل</th><th>پاسخ</th><th>حذف</th></tr></thead><tbody id="rtbl"></tbody></table></div>
<div class="card"><h3>اعضای گروه و موجودی سکه</h3><table><thead><tr><th>نام</th><th>لقب</th><th>سکه</th><th>اقدام</th></tr></thead><tbody id="mtbl"></tbody></table></div>
</div>
<script>
let CID=null,DEFS={};
async function api(u,m='GET',b=null){const r=await fetch(u,{method:m,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):null});if(r.status===401)location.href='/login';return r.json();}
async function init(){const o=await api('/api/overview');DEFS=o.lock_defs;const s=document.getElementById('gsel');s.innerHTML=o.groups.map(g=>'<option value="'+g.chat_id+'">'+g.title+'</option>').join('')||'<option value="">گروهی نیست</option>';if(o.groups.length){CID=o.groups[0].chat_id;loadG();}renderR(o.rules);}
async function loadG(){CID=Number(document.getElementById('gsel').value);if(!CID)return;const d=await api('/api/group/'+CID);
document.getElementById('locks').innerHTML=Object.keys(DEFS).map(k=>'<div class="lock '+(d.group.locks[k]?'on':'')+'" onclick="togL(\\''+k+'\\','+(!d.group.locks[k])+')"><span>'+DEFS[k]+'</span><b>'+(d.group.locks[k]?'قفل':'باز')+'</b></div>').join('');
document.getElementById('mtbl').innerHTML=Object.values(d.members).map(m=>'<tr><td>'+m.full_name+'</td><td>'+(m.nickname||'-')+'</td><td>'+m.coins+'</td><td><button class="btn btn-o" onclick="addC('+m.user_id+')">+سکه</button></td></tr>').join('');}
async function togL(k,v){await api('/api/group/'+CID+'/lock','POST',{key:k,value:v});loadG();}
async function sendG(){const t=document.getElementById('qmsg').value;if(!t||!CID)return;await api('/api/group/'+CID+'/send','POST',{text:t});document.getElementById('qmsg').value='';alert('ارسال شد!');}
async function addC(uid){const v=prompt('چند سکه اضافه شود؟','1000');if(!v)return;await api('/api/group/'+CID+'/coins','POST',{user_id:uid,delta:Number(v)});loadG();}
async function addR(){await api('/api/rules','POST',{chat_id:0,trigger:document.getElementById('rt').value,match_type:document.getElementById('rm').value,perm:document.getElementById('rp').value,action:document.getElementById('ra').value,reply:document.getElementById('rr').value,value:document.getElementById('rr').value});init();}
async function delR(id){await api('/api/rules/'+id,'DELETE');init();}
function renderR(rs){document.getElementById('rtbl').innerHTML=(rs||[]).map(r=>'<tr><td>'+r.trigger+'</td><td>'+r.action+'</td><td>'+(r.reply||'-')+'</td><td><button class="btn btn-o" onclick="delR('+r.id+')">حذف</button></td></tr>').join('');}
async function setWh(){const r=await api('/api/set-webhook','POST',{});alert(r.ok?'وب‌هوک با موفقیت متصل شد!':'خطا: '+JSON.stringify(r));}
init();
</script></body></html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Telegram Webhook (public endpoint)
    if (path === "/webhook" && request.method === "POST") {
      const update = await request.json().catch(() => null);
      if (update) ctx.waitUntil(handleUpdate(env, update));
      return new Response("OK");
    }

    if (path === "/health") return Response.json({ status: "ok" });

    // Login / Logout
    if (path === "/login") return new Response(LOGIN_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    if (path === "/api/login" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!env.WEB_PASSWORD || body.password === env.WEB_PASSWORD) {
        const tok = env.WEB_PASSWORD ? await signToken(env.WEB_PASSWORD) : "open";
        return new Response(JSON.stringify({ ok: true }), {
          headers: {
            "Content-Type": "application/json",
            "Set-Cookie": `cf_panel=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`,
          },
        });
      }
      return Response.json({ error: "Invalid password" }, { status: 401 });
    }
    if (path === "/api/logout" && request.method === "POST") {
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json", "Set-Cookie": "cf_panel=; Path=/; Max-Age=0" },
      });
    }

    // Protected Routes
    if (!(await isAuthed(request, env))) {
      if (path.startsWith("/api/")) return Response.json({ error: "Unauthorized" }, { status: 401 });
      return Response.redirect(url.origin + "/login", 302);
    }

    if (path === "/") return new Response(PANEL_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });

    if (path === "/api/overview") {
      const groups = await kvGet(env, "groups_index", []);
      const rules = await kvGet(env, "custom_rules", []);
      return Response.json({ groups, rules, lock_defs: LOCK_DEFS });
    }

    if (path === "/api/set-webhook" && request.method === "POST") {
      const res = await tg(env, "setWebhook", { url: `${url.origin}/webhook`, drop_pending_updates: true });
      return Response.json(res);
    }

    if (path.startsWith("/api/group/")) {
      const parts = path.split("/");
      const cid = Number(parts[3]);
      const sub = parts[4] || "";
      if (!sub && request.method === "GET") {
        const group = await getGroup(env, cid);
        const members = await getMembersMap(env, cid);
        return Response.json({ group, members });
      }
      const body = await request.json().catch(() => ({}));
      if (sub === "lock") {
        const g = await getGroup(env, cid);
        g.locks[body.key] = Boolean(body.value);
        await kvSet(env, `grp:${cid}`, g);
        return Response.json({ ok: true });
      }
      if (sub === "send") {
        const r = await sendMsg(env, cid, String(body.text || ""));
        return Response.json(r);
      }
      if (sub === "coins") {
        const map = await getMembersMap(env, cid);
        if (map[body.user_id]) {
          map[body.user_id].coins = Math.max(0, map[body.user_id].coins + Number(body.delta || 0));
          await kvSet(env, `mems:${cid}`, map);
        }
        return Response.json({ ok: true });
      }
    }

    if (path === "/api/rules" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const rules = await kvGet(env, "custom_rules", []);
      rules.unshift({ id: Date.now(), enabled: true, ...body });
      await kvSet(env, "custom_rules", rules);
      return Response.json({ ok: true });
    }

    if (path.startsWith("/api/rules/") && request.method === "DELETE") {
      const id = Number(path.split("/")[3]);
      const rules = (await kvGet(env, "custom_rules", [])).filter((r) => r.id !== id);
      await kvSet(env, "custom_rules", rules);
      return Response.json({ ok: true });
    }

    return new Response("Not Found", { status: 404 });
  },
};
