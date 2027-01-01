'use strict';
{
const $ = s => document.querySelector(s);
const main = $('#main-content');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => n.toLocaleString('en-US');
const STATUS = {
  statutory: ['全國法定註冊', '法律規定要註冊或領照，全境適用同一套制度。'],
  subnational: ['各州、省或邦自管', '沒有全國統一的執照，要看當地規定。'],
  partial: ['只管部分行為或職稱', '沒有中醫師專屬執照，從別的醫療資格管理。'],
  physician: ['由一般醫師使用', '漢方由醫師開立，針師和灸師另外考照。'],
  voluntary: ['自願名冊', '沒有全國性的法定註冊，靠專業團體的名冊。']
};
const COVER = {broad: '有，範圍較廣', partial: '部分給付', narrow: '限特定對象或病症', none: '沒有', unknown: '沒有查到'};
const AVAIL = {open_data: '有可下載的官方清單', partial_list: '只有一部分的官方清單', lookup_only: '沒有清單，只能逐筆查詢', none: '沒有找到清單，也沒有診所查詢'};
const SEC = {legal: '法律怎麼管', qualification: '怎麼成為從業者', insurance: '保險和費用', clinics: '診所和醫院', history: '大事年表'};
let D, C;

const date = s => esc(s).replace(/^(\d{4})-(\d\d)-(\d\d)$/, (m, y, a, b) => `${y}年${+a}月${+b}日`).replace(/^(\d{4})-(\d\d)$/, (m, y, a) => `${y}年${+a}月`).replace(/^(\d{4})$/, '$1年');
const safe = u => /^https?:\/\//.test(u || '') ? esc(u) : '';
const ext = (u, t) => safe(u) ? `<a href="${safe(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t);
// 來源編號：有網址就直接連過去，沒有就捲到頁尾的來源清單
const cite = (ids, S) => ids.map(id => {
  const i = S.findIndex(s => s.id === id), s = S[i];
  const t = `來源${i + 1}：${s.publisher}，${s.title}`;
  return safe(s.url) ? `<a href="${safe(s.url)}" target="_blank" rel="noopener" title="${esc(t)}" aria-label="${esc(t)}">[${i + 1}]</a>` : `<button type="button" class="ref" data-go="src" data-c="${S.cid || ''}" title="${esc(t)}" aria-label="${esc(t)}">[${i + 1}]</button>`;
}).join('');
const meta = (x, S) => `<span class="meta">${x.as_of ? '（' + date(x.as_of) + '）' : ''}${cite(x.src, S)}</span>`;
const items = (a, S) => `<ul class="items">${a.map(x => `<li>${esc(x.text)}${meta(x, S)}</li>`).join('')}</ul>`;
const sources = (S, title = '資料來源') => `<section class="band" id="src"><h2>${title}</h2><ol class="src">${S.map((s, i) => `<li><span>${i + 1}.</span><span>${esc(s.publisher)}，${ext(s.url, s.title)}${s.data_date ? `<small>（資料日期：${date(s.data_date)}）</small>` : ''}${s.url ? '' : '<small>（該網站條款要求先取得許可才能放連結，這裡只列頁名）</small>'}</span></li>`).join('')}</ol></section>`;
const num = (c, n) => `<strong>${n.value >= 1e6 && n.value % 1e4 === 0 ? fmt(n.value / 1e4) + '<span>萬' + esc(n.unit) : fmt(n.value) + '<span>' + esc(n.unit)}</span></strong>`;
const primary = c => c.primary.map(p => c.numbers.find(n => n.label_zh === p));
const link = c => `<a href="#c-${c.id}">${esc(c.name_zh)}</a>`;
const by = id => C.find(c => c.id === id);

const REGION = [['亞洲', 'tw cn hk mo sg my th vn kr jp'], ['大洋洲', 'au nz'], ['美洲', 'us ca'], ['歐洲', 'uk de ch pt'], ['非洲', 'za']];
// 銀杏葉：x、y 是葉柄接點，r 是角度，k 是大小，c 是顏色編號
const leaf = (x, y, r, k, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path class="stem" d="M0 0C-1-14 2-26 0-40"/><path class="l${c}" d="M0-38C-14-52-46-60-66-82C-70-92-62-104-54-110C-50-118-40-124-32-124C-26-132-12-134-5-130C-3-118-2-108 0-98C2-108 4-119 7-131C15-135 27-132 33-124C42-124 51-117 54-109C63-103 70-92 66-82C46-60 14-52 0-38Z"/><path class="vein" d="M-3-46C-16-62-40-74-56-90M-2-46C-12-68-30-88-40-112M-1-46C-6-72-14-98-18-122M1-46C6-72 15-98 19-122M2-46C12-68 30-88 41-112M3-46C16-62 40-74 56-90"/></g>`;
const art = `<svg class="art" viewBox="0 0 640 460" preserveAspectRatio="xMaxYMin slice" role="img" aria-label="銀杏枝葉">
<path class="twig" d="M660 34C560 60 470 70 380 118C310 156 262 190 196 206"/><path class="twig t2" d="M470 82C450 140 430 180 396 226"/>
${[[600, 50, 168, .95, 3], [560, 62, 205, 1.05, 1], [520, 68, 150, 1, 2], [470, 84, 20, .8, 3], [452, 120, 128, 1.1, 1], [430, 168, 232, 1, 2], [396, 226, 176, 1.25, 1], [396, 226, 222, 1, 3], [396, 226, 132, 1.05, 2], [372, 122, 338, .85, 1], [330, 146, 196, 1.1, 3], [286, 172, 318, .8, 2], [196, 206, 262, 1.05, 1], [196, 206, 214, .95, 2], [240, 194, 160, .85, 1], [90, 300, 300, .62, 1], [250, 440, 20, .55, 3], [560, 400, 335, .7, 1]].map(v => leaf(...v)).join('')}
</svg>`;

const lack = (T, c) => `<section class="band${c ? ' cel' : ''}"><h2>還缺什麼</h2><ul class="items">${T.missing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
const bars = (R, u) => `<ul class="bars wide">${R.map(([t, n]) => `<li><span>${esc(t)}</span><div><i style="width:${n / Math.max(...R.map(r => r[1])) * 100}%"></i></div><b>${n}${u}</b></li>`).join('')}</ul>`;

const V = {
home() {
  const g = Object.keys(STATUS).map(k => `<li><div><h3>${STATUS[k][0]}</h3><small>${STATUS[k][1]}</small></div><div class="chips">${C.filter(c => c.status === k).map(link).join('')}</div></li>`).join('');
  return `<section class="hero"><div><h1>各國中醫、中醫師與診所</h1><p>19個國家和地區怎麼管中醫、怎麼培養中醫師，還有常見的中醫技術、藥材和器材從哪裡來。每一項都附來源。</p><p class="go"><a href="#compare">比較兩個國家</a><a href="#practitioners">查執照</a></p></div>${art}</section>
<section class="band places" aria-label="國家和地區目錄">${REGION.map(([t, ids]) => `<div><h2>${t}</h2><ul>${ids.split(' ').map(by).map(c => `<li><a href="#c-${c.id}"><b>${esc(c.name_zh)}</b><small>${STATUS[c.status][0]}</small></a></li>`).join('')}</ul></div>`).join('')}</section>
<section class="band cel"><h2>從主題看</h2><div class="cols four">
<div><h3><a href="#training">中醫師怎麼培養</a></h3><p>台灣要讀七年，或大學畢業後再讀五年。其他地方的學制、實習和考試差很多。</p></div>
<div><h3><a href="#techniques">有哪些中醫技術</a></h3><p>把脈、煎藥、針灸、拔罐到推拿，分別是什麼、有什麼風險、誰可以做。</p></div>
<div><h3><a href="#herbs">藥材從哪裡來</a></h3><p>台灣2024年進口的中藥材，87.7%來自中國大陸（含香港）。</p></div>
<div><h3><a href="#devices">器材從哪裡來</a></h3><p>針灸針、電針機和拔罐器的產地、國際標準和各地規定。</p></div></div></section>
<section class="band"><h2>同樣叫中醫，管法差很多</h2><ul class="groups">${g}</ul></section>
<section class="band cel"><h2>看診前先查三件事</h2><div class="cols">
<div><h3>這個人有沒有執照</h3><p>多數地方有公開名冊可以查。名冊上的職稱也要看，例如香港的「註冊中醫」和「表列中醫」不一樣。</p><p><a href="#practitioners">各國查執照的地方</a></p></div>
<div><h3>這家診所有沒有登記</h3><p>有些地方管診所，有些只管人。能查到的官方名單整理在診所頁。</p><p><a href="#clinics">各國診所資料</a></p></div>
<div><h3>保險給不給付</h3><p>有的全民健保給付，有的只給付特定病症的針灸，有的要自費。</p><p><a href="#compare">各國保險比較</a></p></div></div></section>
<section class="band"><h2>名字相近，不一定是同一套</h2><div class="cols">
<div><h3>韓醫學</h3><p>韓國自己發展的體系，有《東醫寶鑑》和四象體質醫學。和中醫共享古代漢文醫學的源頭，韓醫師另外考照。</p><p><a href="#c-kr">看韓國</a></p></div>
<div><h3>漢方</h3><p>源自古代中國，在日本發展了一千多年。由一般醫師開立，診斷重視腹診。</p><p><a href="#c-jp">看日本</a></p></div>
<div><h3>越南傳統醫學</h3><p>深受中國古代醫學影響，又發展出以本地藥材為主的「南藥」。</p><p><a href="#c-vn">看越南</a></p></div></div></section>`;
},
compare() {
  const opt = s => C.map(c => `<option value="${c.id}"${c.id === s ? ' selected' : ''}>${esc(c.name_zh)}</option>`).join('');
  return `<section class="band"><h1>國家比較</h1><p>先挑兩個並排看，或往下看全部19個。</p>
<div class="tools"><label for="cmp-a">第一個<select id="cmp-a">${opt('tw')}</select></label><label for="cmp-b">第二個<select id="cmp-b">${opt('cn')}</select></label></div><div id="pair"></div></section>
<section class="band cel"><h2>全部國家和地區</h2><div class="tools"><label for="q">搜尋<input id="q" type="search" placeholder="例如：針灸、健保、香港" autocomplete="off"></label><div class="chips" role="group" aria-label="管理方式"><button type="button" data-f="" aria-pressed="true">全部</button>${Object.keys(STATUS).map(k => `<button type="button" data-f="${k}" aria-pressed="false">${STATUS[k][0]}</button>`).join('')}</div></div><div id="all" aria-live="polite"></div></section>`;
},
practitioners() {
  return `<section class="band"><h1>中醫師</h1><p>各地對「中醫師」的定義不同：有的只算在執業的人，有的算累計執照數，有的只算會針灸的醫師。看數字時請連同說明一起看，不能直接比大小。</p>
<table class="stack"><thead><tr><th>國家和地區</th><th>主要人數</th><th>怎麼算的</th><th>日期和來源</th></tr></thead><tbody>${C.map(c => {
    const p = primary(c).filter(n => !/[家間]/.test(n.unit));
    return p.length ? p.map((n, i) => `<tr><th>${link(c)}</th><td data-l="人數"><span><b>${fmt(n.value)}</b> ${esc(n.unit)}<br>${esc(n.label_zh)}</span></td><td data-l="怎麼算的">${esc(n.note)}</td><td data-l="日期來源"><span>${date(n.as_of)} ${cite(n.src, c.sources)}</span></td></tr>`).join('') : `<tr><th>${link(c)}</th><td data-l="人數">沒有找到全國總人數</td><td data-l="怎麼算的"></td><td data-l="日期來源"></td></tr>`;
  }).join('')}</tbody></table></section>
<section class="band cel"><h2>怎麼查執照</h2><ul class="groups">${C.map(c => `<li><div><h3>${link(c)}</h3></div><div>${c.check_licence ? `<p>${ext(c.check_licence.url, c.check_licence.name_zh)}</p><p>${esc(c.check_licence.how)}<span class="meta">${cite(c.check_licence.src, c.sources)}</span></p>` : '<p>沒有找到民眾可以用的公開查詢頁。</p>'}</div></li>`).join('')}</ul></section>
<section class="band"><h2>成為從業者的主要途徑</h2><p><a href="#training">各國的學制、實習和考試比較</a></p><ul class="groups">${C.map(c => `<li><div><h3>${link(c)}</h3><small>${esc(c.local_term)}</small></div><div>${items(c.sections.qualification.slice(0, 2), c.sources)}</div></li>`).join('')}</ul></section>`;
},
clinics() {
  const tw = by('tw'), hk = by('hk'), B = [...tw.by_county].sort((a, b) => b.clinics - a.clinics), m = B[0].clinics;
  return `<section class="band"><h1>中醫診所</h1><p>這裡有台灣各縣市的中醫診所數、各國查得到的官方名單，還有香港18區公營中醫診所的地址。沒有收錄商業診所的推薦或評價。</p></section>
<section class="band cel"><h2>台灣4,270家中醫診所，三成多在臺中和臺北</h2><p>2025年底各縣市家數。連江縣是0家。<span class="meta">${cite(tw.by_county_src, tw.sources)}</span></p><ul class="bars">${B.map(x => `<li><span>${esc(x.county)}</span><div><i style="width:${x.clinics / m * 100}%"></i></div><b>${x.clinics}</b></li>`).join('')}</ul><p><small>數字來自衛生福利部《114年醫事機構服務量統計年報》，由老喬報〈台灣中醫診所數量〉整理；22縣市加總與全國數相符。</small></p></section>
<section class="band"><h2>各國有沒有官方診所名單</h2><p>能整份下載的很少，多數地方只能逐筆查。</p><ul class="groups">${Object.keys(AVAIL).map(k => C.filter(c => c.clinic_data.availability === k).map((c, i) => `<li><div>${i ? '' : `<h3>${AVAIL[k]}</h3>`}</div><div><p><b>${link(c)}</b>　${esc(c.clinic_data.text)}<span class="meta">${cite(c.clinic_data.src, c.sources)}</span></p>${safe(c.clinic_data.url) ? `<p>${ext(c.clinic_data.url, '打開官方頁面')}</p>` : ''}</div></li>`).join('')).join('')}</ul></section>
<section class="band cel"><h2>香港18區公營中醫診所</h2><p>名稱和地址取自醫院管理局開放資料。收費和預約方式請看${ext('https://cmk.ha.org.hk/zh-cht/services/GovtSubsidisedCMServices', '醫院管理局的說明')}。</p><table class="stack"><thead><tr><th>地區</th><th>地址</th></tr></thead><tbody>${hk.public_clinics.map(x => `<tr><th>${esc(x.district)}</th><td data-l="地址">${esc(x.address)}</td></tr>`).join('')}</tbody></table><p><small>資料來源：香港醫院管理局，經資料一線通（DATA.GOV.HK）提供。智慧財產權屬香港特別行政區政府及相關機構。<span class="meta">${cite(['s12'], hk.sources)}</span></small></p></section>
<section class="band"><h2>開診所的規定</h2><ul class="groups">${C.filter(c => c.sections.clinics.length).map(c => `<li><div><h3>${link(c)}</h3></div><div>${items(c.sections.clinics.slice(0, 1), c.sources)}</div></li>`).join('')}</ul></section>`;
},
training() {
  const T = D.topics.training, S = T.sources, f = (v, c) => v ? esc(v) : '沒有查到';
  return `<section class="band"><h1>中醫師怎麼培養</h1><p>先看台灣從入學到執業的完整過程，再比較19個國家和地區。</p></section>
<section class="band cel"><h2>台灣的培養過程</h2><ol class="path">${T.steps.map((g, i) => `<li><h3><b>${i + 1}</b>${esc(g.title)}</h3><div>${g.items.map(x => `<div><h4>${esc(x.title)}</h4><p>${esc(x.text)}${meta(x, S)}</p></div>`).join('')}</div></li>`).join('')}</ol></section>
<section class="band"><h2>各國比較</h2><p>各地的年數和時數算法不同，不能直接比高低。有些地方只管針灸，有些地方把中藥和針灸一起管。</p><table class="stack train"><thead><tr><th>國家和地區</th><th>讀多久</th><th>臨床實習</th><th>考試</th><th>取得資格後</th></tr></thead><tbody>${T.countries.map(c => `<tr><th>${link(by(c.id))}</th><td data-l="讀多久"><span>${f(c.length)}<span class="meta">${cite(c.src, S)}</span></span></td><td data-l="臨床實習">${f(c.clinical)}</td><td data-l="考試">${f(c.exam)}</td><td data-l="之後">${f(c.after)}</td></tr>`).join('')}</tbody></table></section>
<section class="band cel"><h2>其他途徑和補充</h2>${items(T.extra, S)}</section>${lack(T)}${sources(S)}`;
},
techniques() {
  const T = D.topics.techniques, S = T.sources, row = (t, v) => v ? `<div><dt>${t}</dt><dd>${esc(v)}</dd></div>` : '';
  return `<section class="band"><h1>有哪些中醫技術</h1><p>這一頁說明每種技術是什麼、有什麼風險、規定怎麼寫，不教怎麼做，也不建議用來治什麼病。</p></section>
<div class="band toc" style="padding-block:6px">${T.groups.map((g, i) => `<button type="button" data-go="g${i}">${esc(g.title)}</button>`).join('')}<button type="button" data-go="law">台灣的規定</button></div>
${T.groups.map((g, i) => `<section class="band${i % 2 ? ' cel' : ''}" id="g${i}"><h2>${esc(g.title)}</h2>${g.intro ? `<p>${esc(g.intro.text)}${meta(g.intro, S)}</p>` : ''}<div class="techs">${g.items.map(x => `<article><h3>${esc(x.name)}</h3><p>${esc(x.what)}</p><dl>${row('風險', x.risk)}${row('規定', x.rule)}${row('研究', x.evidence)}</dl>${meta(x, S)}</article>`).join('')}</div></section>`).join('')}
<section class="band" id="law"><h2>台灣誰可以做、健保付不付</h2>${items(T.taiwan, S)}</section>
<section class="band cel"><h2>國際上怎麼記錄</h2>${items(T.world, S)}<p><a href="#evidence">看研究與安全</a></p></section>${lack(T)}${sources(S)}`;
},
herbs() {
  const T = D.topics.herbs, S = T.sources, [tw, jp] = T.share, [a, b, c, o, w, e] = T.sections;
  return `<section class="band"><h1>藥材從哪裡來</h1><p>台灣和日本用的中藥材，大部分來自中國大陸。這一頁也列出19種常見藥材的基原植物、藥用部位和主要產區。</p></section>
<section class="band cel"><h2>台灣進口的藥材，近九成來自中國大陸</h2><div class="cols"><div><h3>台灣，${date(tw.as_of)}</h3><p><small>依進口重量計算，不含國產。</small></p>${bars([['中國大陸', tw.china_pct], ['其他', tw.other_pct]], '%')}${meta({src: tw.src}, S)}</div><div><h3>日本，${esc(jp.as_of)}</h3><p><small>依漢方業者的使用重量計算。</small></p>${bars([['中國大陸', jp.china_pct], ['日本國產', jp.domestic_pct], ['其他', jp.other_pct]], '%')}${meta({src: jp.src}, S)}</div></div><p><small>台灣的數字把香港算在中國大陸裡。</small></p></section>
<section class="band"><h2>${esc(a.title)}</h2>${items(a.items, S)}</section>
<section class="band cel"><h2>${esc(b.title)}</h2>${items(b.items, S)}</section>
<section class="band"><h2>19種常見藥材</h2><p>產區是中國大陸官方規劃的道地藥材產區，不代表只有那裡出產。</p><table class="stack"><thead><tr><th>藥材</th><th>藥用部位</th><th>基原</th><th>主要產區</th></tr></thead><tbody>${T.herbs.map(h => `<tr><th>${esc(h.name)}</th><td data-l="部位">${esc(h.part)}</td><td data-l="基原"><i lang="la">${esc(h.botanical)}</i></td><td data-l="產區"><span>${esc(h.areas)}<span class="meta">${cite(h.src, S)}</span></span></td></tr>`).join('')}</tbody></table>
<h3 style="margin-top:36px">七個產區包括哪些地方</h3><p><small>百分比是各區占中國大陸中藥材種植面積的比例。${meta(T.regions, S)}</small></p><ul class="items regions">${T.regions.rows.map(r => `<li><b>${r[0]}</b><span>${esc(r[1])}</span><span>${r[2]}%</span></li>`).join('')}</ul></section>
<section class="band cel"><h2>${esc(c.title)}</h2>${items(c.items, S)}</section>
<section class="band"><h2>${esc(o.title)}</h2>${items(o.items, S)}</section>
<section class="band cel"><h2>${esc(w.title)}</h2>${items(w.items, S)}</section>
<section class="band"><h2>${esc(e.title)}</h2>${items(e.items, S)}</section>${lack(T, 1)}${sources(S)}`;
},
devices() {
  const T = D.topics.devices, S = T.sources, N = T.needles, sec = t => T.sections.find(s => s.title === t), put = (t, k) => `<section class="band${k}"><h2>${t}</h2>${items(sec(t).items, S)}</section>`;
  return `<section class="band"><h1>醫療器材從哪裡來</h1><p>這一頁整理中醫常用器材的產地、國際標準和各地規定。沒有列品牌，也不推薦產品。</p></section>
<section class="band cel"><h2>2016年抽驗的針灸針，台灣製和中國大陸製各近一半</h2><p>食品藥物管理署2016年抽驗56件滅菌針灸針的產地。這是抽驗件數，不是市場占有率。<span class="meta">${cite(N.src, S)}</span></p>${bars(N.rows, '件')}${items(sec('台灣的針灸針從哪裡來').items.filter(x => !x.text.startsWith('抽到的')), S)}</section>
<section class="band"><h2>常見器材和國際標準</h2><p>ISO是國際標準組織。有標準不代表這種器材有療效。</p><table class="stack"><thead><tr><th>器材</th><th>用途</th><th>ISO標準</th></tr></thead><tbody>${T.devices.map(x => `<tr><th>${esc(x.name)}</th><td data-l="用途">${esc(x.what)}</td><td data-l="標準"><span>${esc(x.iso)}<span class="meta">${cite(x.src, S)}</span></span></td></tr>`).join('')}</tbody></table></section>
${put('台灣怎麼管', ' cel')}${put('怎麼查一件器材是否合法', '')}${put('使用安全', ' cel')}
<section class="band"><h2>各地怎麼管針灸針和電針機</h2><ul class="groups">${T.rules.map(r => `<li><div><h3>${by(r.id) ? link(by(r.id)) : esc(r.place)}</h3></div><p>${esc(r.text)}<span class="meta">${cite(r.src, S)}</span></p></li>`).join('')}</ul></section>
${put('日本和韓國的數字', ' cel')}${put('國際標準', '')}${lack(T, 1)}${sources(S)}`;
},
evidence() {
  const S = D.sources;
  return `<section class="band"><h1>研究與安全</h1><p>下面只整理大型回顧和官方說明怎麼寫。有研究不代表對每個人都有用，也不能取代看診。</p><div class="cols">${D.evidence.map(e => `<div><h3>${esc(e.title)}</h3>${items(e.items, S)}</div>`).join('')}</div></section>
<section class="band cel"><h2>使用前要知道的風險</h2>${items(D.safety, S)}</section>
<section class="band"><h2>世界衛生組織的立場</h2>${items(D.who, S)}</section>${sources(S)}`;
},
about() {
  return `<section class="band"><h1>資料說明</h1><div class="cols"><div><h2>為什麼是這19個</h2><p>優先收錄有官方人數、法規或名冊可查，而且管理方式有代表性的地方。名單依地區排列，不代表排名。</p><p>還沒收錄的包括印尼、菲律賓、印度、阿拉伯聯合大公國、俄羅斯、法國、義大利、西班牙、荷蘭、匈牙利、巴西等地，不表示當地沒有中醫。</p></div>
<div><h2>怎麼整理</h2><p>每項內容都附來源編號和資料日期。優先用主管機關、法規資料庫和統計單位；找不到才用期刊論文或媒體，來源清單會看得出來。</p><p>查不到的數字就寫查不到，不估算。文字都是重新撰寫，不是官方譯文；法律問題以原文為準。</p></div>
<div><h2>不收什麼</h2><p>不列個別中醫師的姓名，不放評分、推薦或療效見證，也不收商業診所廣告。</p><p>新加坡衛生部、新加坡中醫管理委員會和澳門政府入口網站的條款要求先取得許可才能放連結，所以這些來源只列頁名。</p></div></div></section>
<section class="band cel"><h2>各地還缺的資料</h2><ul class="groups">${C.map(c => `<li><div><h3>${link(c)}</h3></div><ul class="items">${c.missing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')}</ul></section>`;
},
country(c) {
  const S = c.sources, i = C.indexOf(c), p = C[(i + C.length - 1) % C.length], n = C[(i + 1) % C.length];
  const secs = Object.keys(SEC).filter(k => c.sections[k].length);
  const J = c.jurisdictions;
  return `<section class="band head"><div><h1>${esc(c.name_zh)}</h1><p class="term">${esc(c.local_term)}</p><p>${esc(c.summary)}</p></div><svg viewBox="-90 -150 180 160" aria-hidden="true">${leaf(0, 0, 14, 1, 1)}</svg></section>
<div class="band toc" style="padding-block:6px">${[...secs.map(k => [k, SEC[k]]), ['lic', '查執照'], ['miss', '還缺什麼'], ['src', '資料來源']].map(([k, t]) => `<button type="button" data-go="${k}">${t}</button>`).join('')}</div>
<section class="band"><h2>${STATUS[c.status][0]}</h2><p>${esc(c.status_note)}</p><p><b>公共保險：</b>${esc(c.cover.text)}。</p>
<div class="nums">${c.numbers.map(x => `<div>${num(c, x)}<p>${esc(x.label_zh)}</p><small>${esc(x.note)}${x.note ? '。' : ''}${date(x.as_of)}</small><span class="meta">${cite(x.src, S)}</span></div>`).join('')}</div></section>
<section class="band cel" id="lic"><h2>查執照</h2>${c.check_licence ? `<p>${ext(c.check_licence.url, c.check_licence.name_zh)}</p><p>${esc(c.check_licence.how)}<span class="meta">${cite(c.check_licence.src, S)}</span></p>` : '<p>沒有找到民眾可以用的公開查詢頁。</p>'}
<h3 style="margin-top:28px">主管和辦理單位</h3><ul class="items">${c.regulator.map(r => `<li><b>${ext(r.url, r.name_zh)}</b>${r.name_local && r.name_local !== r.name_zh ? ` <small>${esc(r.name_local)}</small>` : ''}<br>${esc(r.role)}<span class="meta">${cite(r.src, S)}</span></li>`).join('')}</ul>
${J ? `<h3 style="margin-top:28px">各${c.id === 'ca' ? '省' : '州'}情況</h3><table class="stack"><thead><tr><th>${c.id === 'ca' ? '省' : '州'}</th><th>要不要執照</th><th>人數</th><th>主管機構</th></tr></thead><tbody>${J.map(j => `<tr><th>${esc(j.name_zh)}</th><td data-l="執照">${j.regulated ? '要' : '不要求針灸執照'}</td><td data-l="人數"><span>${j.practitioners ? `${fmt(j.practitioners)}人（${date(j.as_of)}）` : '沒有資料'}<span class="meta">${cite(j.src, S)}</span></span></td><td data-l="主管機構"><span>${esc(j.regulator || '無')}${safe(j.lookup_url) ? `，${ext(j.lookup_url, '查執照')}` : ''}</span></td></tr>`).join('')}</tbody></table><p><small>各地算法不同，不能直接相加。</small></p>` : ''}</section>
${secs.map((k, x) => `<section class="band${x % 2 ? ' cel' : ''}" id="${k}"><h2>${SEC[k]}</h2>${k === 'history' ? `<ul class="items hist">${c.sections[k].map(h => `<li><b>${esc(h.year)}</b><span>${esc(h.text)}<span class="meta">${cite(h.src, S)}</span></span></li>`).join('')}</ul>` : items(c.sections[k], S)}${k === 'qualification' ? '<p style="margin-top:16px"><a href="#training">和其他國家比較培養方式</a></p>' : ''}${k === 'clinics' ? `<h3 style="margin-top:28px">官方診所資料</h3><p>${esc(c.clinic_data.text)}<span class="meta">${cite(c.clinic_data.src, S)}</span></p>${safe(c.clinic_data.url) ? `<p>${ext(c.clinic_data.url, '打開官方頁面')}</p>` : ''}${c.id === 'tw' || c.id === 'hk' ? '<p><a href="#clinics">看' + (c.id === 'tw' ? '各縣市診所數' : '18區公營診所地址') + '</a></p>' : ''}` : ''}</section>`).join('')}
<section class="band" id="miss"><h2>還缺什麼</h2><ul class="items">${c.missing.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
${sources(S)}<div class="band pn"><a href="#c-${p.id}">上一個：${esc(p.name_zh)}</a><a href="#c-${n.id}">下一個：${esc(n.name_zh)}</a></div>`;
}};

const people = c => primary(c).map(n => `${esc(n.label_zh)} ${fmt(n.value)}${esc(n.unit)}<small>（${date(n.as_of)}）</small>`).join('<br>');
const rows = [['管理方式', c => STATUS[c.status][0] + '。' + esc(c.status_note)], ['主要數字', people], ['公共保險', c => (c.cover.level === 'unknown' ? '' : COVER[c.cover.level] + '。') + esc(c.cover.text)], ['查執照', c => c.check_licence ? ext(c.check_licence.url, c.check_licence.name_zh) : '沒有找到公開查詢頁'], ['診所名單', c => AVAIL[c.clinic_data.availability]], ['完整介紹', c => `<a href="#c-${c.id}">看${esc(c.name_zh)}</a>`]];
const pair = () => { const a = by($('#cmp-a').value), b = by($('#cmp-b').value); $('#pair').innerHTML = `<table class="pair"><thead><tr><th></th><th>${link(a)}</th><th>${link(b)}</th></tr></thead><tbody>${rows.map(([t, f]) => `<tr><th>${t}</th><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('')}</tbody></table>`; };
const list = () => {
  const q = $('#q').value.trim().toLowerCase(), f = $('[data-f][aria-pressed=true]').dataset.f;
  const R = C.filter(c => (!f || c.status === f) && (!q || [c.name_zh, c.name_en, c.local_term, c.summary, c.status_note, c.cover.text, ...Object.values(c.sections).flat().map(x => x.text)].join(' ').toLowerCase().includes(q)));
  $('#all').innerHTML = R.length ? `<p>${R.length}個符合。</p><table class="stack"><thead><tr><th>國家和地區</th>${rows.slice(0, 5).map(r => `<th>${r[0]}</th>`).join('')}</tr></thead><tbody>${R.map(c => `<tr><th>${link(c)}</th>${rows.slice(0, 5).map(([t, g], i) => `<td data-l="${t}"><span>${i ? g(c) : STATUS[c.status][0]}</span></td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="none">沒有符合的國家。換個詞，或按「全部」。</p>';
};

function show(first) {
  const h = location.hash.slice(1), c = h.startsWith('c-') && by(h.slice(2)), v = !c && h !== 'country' && Object.hasOwn(V, h) ? h : c ? '' : 'home';
  main.innerHTML = c ? V.country(c) : V[v]();
  document.title = (c ? c.name_zh + '｜' : v === 'home' ? '' : main.querySelector('h1').textContent + '｜') + '各國中醫指南';
  document.querySelectorAll('.links a').forEach(a => a.getAttribute('href') === '#' + v ? (a.setAttribute('aria-current', 'page'), a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 40) : a.removeAttribute('aria-current'));
  if (v === 'compare') { pair(); list(); }
  if (!first) { scrollTo(0, 0); main.focus({preventScroll: true}); }
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'), f = e.target.closest('[data-f]');
  if (e.target.closest('#skip')) { e.preventDefault(); main.focus(); }
  if (g) { const t = document.getElementById(g.dataset.go); t ? t.scrollIntoView() : location.hash = 'c-' + g.dataset.c; }
  if (f) { document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b === f)); list(); }
});
main.addEventListener('input', e => { if (e.target.id === 'q') list(); if (/^cmp-/.test(e.target.id)) pair(); });
addEventListener('hashchange', () => C && show());
fetch('data/site.json').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => { D = d; C = d.countries; C.forEach(c => c.sources.cid = c.id); show(true); })
  .catch(() => { main.innerHTML = '<section class="band"><h1>資料沒有載入</h1><p>請重新整理頁面再試一次。</p></section>'; });
}
