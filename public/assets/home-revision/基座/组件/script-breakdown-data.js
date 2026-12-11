const COVER = new URL('../assets/script-breakdown/record-cover.png', import.meta.url).href;
export const RECORD_STORE = 'ty.script.breakdown.records.v1';
export const RECORD_TYPES = ['短剧', '解说剧', '漫剧', '小说'];
const synopsis = '重生归来，掌握生死之力，揭开家族千年秘密，改写命运轨迹。曾经被人踩在脚下的废物，如今一朝觉醒，逆天改命...';
const cover = name => new URL(`../../首页/assets/v2/insp-${name}.jpg`, import.meta.url).href;
const SEED = [
  {id:'figma-processing', title:'摊牌了，我能掌人生死', type:'短剧', market:'国内', date:'2026-04-18 10:20', status:'processing', progress:55, cover:'', synopsis:'', tags:[], owner:'用户00750075', project:'默认项目', source:'figma'},
  {id:'figma-ready', title:'摊牌了，我能掌人生死', type:'短剧', market:'国内', date:'2026-04-18 10:20', status:'ready', cover:'', synopsis, tags:['男频','玄幻','脑洞','种田'], owner:'编剧组·林晓', project:'玄幻逆袭系列第二季（重点项目）', source:'figma'},
  {id:'figma-cover', title:'摊牌了，我能掌人生死', type:'短剧', market:'国内', date:'2026-04-18 10:20', status:'ready', cover:COVER, synopsis, tags:['男频','玄幻','脑洞','种田'], owner:'用户00750075', project:'默认项目', source:'figma'},
  {id:'sample-bookshop', title:'南枝书局：父亲失踪后我接手了整条街的秘密', type:'短剧', market:'国内', date:'2026-04-17 21:36', status:'ready', cover:cover('nanzhi-bookshop'), synopsis:'父亲蒙冤失踪后，刻书匠沈知微接手濒临倒闭的南枝书局。她发现一批旧书里夹着同一个人的批注，顺着笔迹找到了当年案子的另一位证人。', tags:['女频','古装','经营','悬疑'], owner:'运营-张一鸣', project:'2026 春节档古装短剧企划', source:'sample'},
  {id:'sample-rain-call', title:'雨夜来电', type:'解说剧', market:'国内', date:'2026-04-16 23:05', status:'processing', progress:18, cover:cover('rain-call'), synopsis:'', tags:[], owner:'用户18826603771', project:'悬疑单元剧', source:'sample'},
  {id:'sample-ginger-tea', title:'姜茶要趁热', type:'漫剧', market:'国内', date:'2026-04-15 14:12', status:'ready', cover:cover('ginger-tea'), synopsis:'失业返乡的姜禾准备卖掉母亲的小吃摊，却被一本记满赊账和口味的旧账本绊住。每还上一笔账，她就多认识一个母亲没说过的故事。', tags:['家庭','美食','女性成长','治愈'], owner:'林晓', project:'品牌联名·城市夜话', source:'sample'},
  {id:'sample-doctor', title:'明天的医生', type:'短剧', market:'海外', date:'2026-04-12 09:40', status:'failed', cover:cover('doctor-tomorrow'), synopsis:'规培医生许知意第一次独立值夜班，就遇到一位拒绝留下姓名的老人。', tags:['职场','医疗','温情'], owner:'海外发行组-Alexander Chen', project:'Overseas Short Drama Q2 Pilot Program', source:'sample'},
  {id:'sample-seventh-letter', title:'第七封信', type:'短剧', market:'国内', date:'2026-04-11 16:52', status:'failed', cover:cover('seventh-letter'), synopsis:'', tags:[], errorCode:'SCRIPT_TOO_LONG', errorMessage:'剧本超过 30 万字，请拆分后重新解析。', owner:'运营-张一鸣', project:'2026 春节档古装短剧企划', source:'sample'},
  {id:'sample-herbal', title:'百草堂的夜班学徒', type:'漫剧', market:'国内', date:'2026-04-10 11:03', status:'failed', cover:cover('herbal-shop'), synopsis:'中医世家的小女儿苏半夏被罚去守夜，却发现药柜里每晚都会多出一味不存在的药材。', tags:['奇幻','中医','成长'], errorCode:'EPISODE_SPLIT_FAILED', errorMessage:'分集切分失败，请检查剧本章节标题后重试。', owner:'用户18826603771', project:'默认项目', source:'sample'},
  {id:'sample-ferry', title:'末班渡轮', type:'小说', market:'国内', date:'2026-04-09 18:20', status:'ready', cover:cover('last-ferry'), synopsis:'台风前夜，最后一班渡轮上的七名乘客各自藏着一张不属于自己的船票。船长发现，名单上多出来的那个人十年前就已经失踪。', tags:['悬疑','群像','反转','海岛'], owner:'用户00750075', project:'默认项目', source:'sample'},
  {id:'sample-contract', title:'合约之外', type:'小说', market:'国内', date:'2026-04-05 08:30', status:'failed', cover:'', synopsis:'', tags:[], errorCode:'FILE_PARSE_ERROR', errorMessage:'文件无法读取，请上传 docx / txt / pdf 格式的剧本。', owner:'编剧组·林晓', project:'都市情感合集', source:'sample'},
  {id:'sample-alley', title:'巷子里的灯', type:'解说剧', market:'国内', date:'2026-04-02 20:48', status:'pending', cover:'', synopsis:'', tags:[], owner:'编剧组·林晓', project:'城市烟火系列', source:'sample'},
];
const SEED_VERSION_KEY = 'ty.script.breakdown.seed', SEED_VERSION = '3';
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 已有本地记录时只补一次新样例：保留用户自己的记录，样例记录补齐创建人 / 项目字段
function mergeSeed(records) {
  if (localStorage.getItem(SEED_VERSION_KEY) === SEED_VERSION) return records;
  const seeds = new Map(SEED.map(seed => [seed.id, seed]));
  const merged = [...records.map(record => seeds.has(record.id) ? {owner:seeds.get(record.id).owner, project:seeds.get(record.id).project, ...record} : record), ...SEED.filter(seed => !records.some(record => record.id === seed.id))]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  localStorage.setItem(RECORD_STORE, JSON.stringify(merged));
  localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
  return merged;
}
export function readRecords() {
  try {
    const raw = localStorage.getItem(RECORD_STORE);
    if (raw === null) return structuredClone(SEED);
    const records = JSON.parse(raw);
    return Array.isArray(records) ? mergeSeed(records.filter(r => r && typeof r.id === 'string' && typeof r.title === 'string')) : structuredClone(SEED);
  } catch { return structuredClone(SEED); }
}
export function writeRecords(records) { localStorage.setItem(RECORD_STORE, JSON.stringify(records)); }
export function recordDate() { return new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'}).format(new Date()); }
// 图标的图形直接取自基座 sprite，避免 Shadow DOM 的 use 无法引用外层节点。
export function icon(name, size = 16) {
  const source = document.querySelector(`#app-sprite #i-${name}`);
  return `<svg class="i" width="${size}" height="${size}" viewBox="${source?.getAttribute('viewBox') || '0 0 24 24'}" aria-hidden="true">${source?.innerHTML || ''}</svg>`;
}
export function hydrateIcons(root) {
  root.querySelectorAll('svg.i use').forEach(use => {
    const source = document.querySelector(`#app-sprite ${use.getAttribute('href')}`);
    if (source) { use.parentElement.setAttribute('viewBox', source.getAttribute('viewBox') || '0 0 24 24'); use.outerHTML = source.innerHTML; }
  });
}
