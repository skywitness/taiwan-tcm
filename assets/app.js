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
  return safe(s.url) ? `<a href="${safe(s.url)}" target="_blank" rel="noopener" title="${esc(t)}" aria-label="${esc(t)}">[${i + 1}]</a>` : `<button type="button" data-go="src" data-c="${S.cid || ''}" title="${esc(t)}" aria-label="${esc(t)}">[${i + 1}]</button>`;
}).join('');
const meta = (x, S) => `<span class="meta">${x.as_of ? '（' + date(x.as_of) + '）' : ''}${cite(x.src, S)}</span>`;
const items = (a, S) => `<ul class="items">${a.map(x => `<li>${esc(x.text)}${meta(x, S)}</li>`).join('')}</ul>`;
const sources = (S, title = '資料來源') => `<section class="band" id="src"><h2>${title}</h2><ol class="src">${S.map((s, i) => `<li><span>${i + 1}.</span><span>${esc(s.publisher)}，${ext(s.url, s.title)}${s.data_date ? `<small>（資料日期：${date(s.data_date)}）</small>` : ''}${s.url ? '' : '<small>（該網站條款要求先取得許可才能放連結，這裡只列頁名）</small>'}</span></li>`).join('')}</ol></section>`;
const num = (c, n) => `<strong>${n.value >= 1e6 && n.value % 1e4 === 0 ? fmt(n.value / 1e4) + '<span>萬' + esc(n.unit) : fmt(n.value) + '<span>' + esc(n.unit)}</span></strong>`;
const primary = c => c.primary.map(p => c.numbers.find(n => n.label_zh === p));
const link = c => `<a href="#c-${c.id}">${esc(c.name_zh)}</a>`;
const by = id => C.find(c => c.id === id);

const shelf = `<svg class="shelf" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax slice" role="img" aria-label="藥櫃上的青瓷罐、研缽和戥子">
<defs><linearGradient id="g" x2="1"><stop stop-color="#f4fbf7"/><stop offset=".45" stop-color="#9cc9b6"/><stop offset="1" stop-color="#4f8f79"/></linearGradient><linearGradient id="w" x2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#b9c8d6"/></linearGradient><linearGradient id="b" x2="1"><stop stop-color="#ffdd86"/><stop offset="1" stop-color="#b57f1c"/></linearGradient></defs>
${[[250, 1, 'g'], [345, .78, 'w'], [820, .9, 'g'], [925, 1.05, 'w'], [60, .9, 'w'], [1090, .85, 'g']].map(([x, k, f]) => `<g transform="translate(${x} 170) scale(${k})"><path d="M-34 0C-52-30-50-82-26-98L-26-108H26V-98C50-82 52-30 34 0Z" fill="url(#${f})"/><path d="M-32-108H32L27-120H-27Z" fill="url(#${f})"/><circle cy="-126" r="8" fill="url(#${f})"/><path d="M-20-72H20V-26H-20Z" fill="#b5301f"/><path d="M-11-60H11M-11-49H11M0-64V-34" stroke="#fff3d6" stroke-width="4" fill="none"/></g>`).join('')}
<g transform="translate(585 170)"><path d="M-10-62L58-142" stroke="#a7742a" stroke-width="15" stroke-linecap="round"/><path d="M-10-62L58-142" stroke="#e7b45c" stroke-width="5" stroke-linecap="round"/><path d="M-62-74H62C60-38 42-14 24-10V0H-24V-10C-42-14-60-38-62-74Z" fill="url(#b)"/><ellipse cy="-74" rx="62" ry="11" fill="#7d5413"/></g>
<g transform="translate(700 170)" fill="none" stroke="#8a5d14" stroke-width="2"><path d="M-35-118H75" stroke="#7a1b10" stroke-width="6" stroke-linecap="round"/><path d="M-20-118L-42-44M-20-118L2-44"/><path d="M-46-44Q-20-22 6-44Z" fill="url(#b)"/><path d="M45-118V-76"/><path d="M37-76H53L57-50H33Z" fill="url(#b)"/><path d="M5-118V-140"/></g>
<g transform="translate(450 170)"><path d="M-46 0Q-50-34 0-36T46 0Z" fill="url(#w)"/><path d="M-34-30C-24-58-8-40 0-56S26-52 34-30Q0-20-34-30Z" fill="#a8622c"/><path d="M-22-34Q-12-50 2-40M4-36Q14-52 26-36" stroke="#5f3010" stroke-width="4" fill="none" stroke-linecap="round"/></g>
</svg>`;

const V = {
home() {
  const g = Object.keys(STATUS).map(k => `<li><div><h3>${STATUS[k][0]}</h3><small>${STATUS[k][1]}</small></div><div class="chips">${C.filter(c => c.status === k).map(link).join('')}</div></li>`).join('');
  return `<section class="band intro"><h1>各國中醫、中醫師與診所</h1><p>收錄19個國家和地區。打開一格抽屜，看當地怎麼管中醫、誰可以看診、保險給不給付、診所去哪裡查。</p></section>
${shelf}<section class="cab" aria-label="國家和地區目錄"><ul>${C.map(c => `<li><a class="drawer" href="#c-${c.id}"><b>${esc(c.name_zh)}</b><i></i></a></li>`).join('')}<li class="all"><a class="drawer" href="#compare"><b>一起比較</b><i></i></a></li></ul></section>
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
    const p = primary(c).filter(n => !['clinics', 'hospitals'].includes(n.key));
    return p.length ? p.map((n, i) => `<tr><th>${link(c)}</th><td data-l="人數"><span><b>${fmt(n.value)}</b> ${esc(n.unit)}<br>${esc(n.label_zh)}</span></td><td data-l="怎麼算的">${esc(n.note)}</td><td data-l="日期來源"><span>${date(n.as_of)} ${cite(n.src, c.sources)}</span></td></tr>`).join('') : `<tr><th>${link(c)}</th><td data-l="人數">沒有找到全國總人數</td><td data-l="怎麼算的"></td><td data-l="日期來源"></td></tr>`;
  }).join('')}</tbody></table></section>
<section class="band cel"><h2>怎麼查執照</h2><ul class="groups">${C.map(c => `<li><div><h3>${link(c)}</h3></div><div>${c.check_licence ? `<p>${ext(c.check_licence.url, c.check_licence.name_zh)}</p><p>${esc(c.check_licence.how)}<span class="meta">${cite(c.check_licence.src, c.sources)}</span></p>` : '<p>沒有找到民眾可以用的公開查詢頁。</p>'}</div></li>`).join('')}</ul></section>
<section class="band"><h2>成為從業者的主要途徑</h2><ul class="groups">${C.map(c => `<li><div><h3>${link(c)}</h3><small>${esc(c.local_term)}</small></div><div>${items(c.sections.qualification.slice(0, 2), c.sources)}</div></li>`).join('')}</ul></section>`;
},
clinics() {
  const tw = by('tw'), hk = by('hk'), B = [...tw.by_county].sort((a, b) => b.clinics - a.clinics), m = B[0].clinics;
  return `<section class="band"><h1>中醫診所</h1><p>這裡有台灣各縣市的中醫診所數、各國查得到的官方名單，還有香港18區公營中醫診所的地址。沒有收錄商業診所的推薦或評價。</p></section>
<section class="band cel"><h2>台灣4,270家中醫診所，三成多在臺中和臺北</h2><p>2025年底各縣市家數。連江縣是0家。<span class="meta">${cite(tw.by_county_src, tw.sources)}</span></p><ul class="bars">${B.map(x => `<li><span>${esc(x.county)}</span><div><i style="width:${x.clinics / m * 100}%"></i></div><b>${x.clinics}</b></li>`).join('')}</ul><p><small>數字來自衛生福利部《114年醫事機構服務量統計年報》，由老喬報〈台灣中醫診所數量〉整理；22縣市加總與全國數相符。</small></p></section>
<section class="band"><h2>各國有沒有官方診所名單</h2><p>能整份下載的很少，多數地方只能逐筆查。</p><ul class="groups">${Object.keys(AVAIL).map(k => C.filter(c => c.clinic_data.availability === k).map((c, i) => `<li><div>${i ? '' : `<h3>${AVAIL[k]}</h3>`}</div><div><p><b>${link(c)}</b>　${esc(c.clinic_data.text)}<span class="meta">${cite(c.clinic_data.src, c.sources)}</span></p>${safe(c.clinic_data.url) ? `<p>${ext(c.clinic_data.url, '打開官方頁面')}</p>` : ''}</div></li>`).join('')).join('')}</ul></section>
<section class="band cel"><h2>香港18區公營中醫診所</h2><p>名稱和地址取自醫院管理局開放資料。收費和預約方式請看${ext('https://cmk.ha.org.hk/zh-cht/services/GovtSubsidisedCMServices', '醫院管理局的說明')}。</p><table class="stack"><thead><tr><th>地區</th><th>地址</th></tr></thead><tbody>${hk.public_clinics.map(x => `<tr><th>${esc(x.district)}</th><td data-l="地址">${esc(x.address)}</td></tr>`).join('')}</tbody></table><p><small>資料來源：香港醫院管理局，經資料一線通（DATA.GOV.HK）提供。智慧財產權屬香港特別行政區政府及相關機構。<span class="meta">${cite(['s12'], hk.sources)}</span></small></p></section>
<section class="band"><h2>開診所的規定</h2><ul class="groups">${C.filter(c => c.sections.clinics.length).map(c => `<li><div><h3>${link(c)}</h3></div><div>${items(c.sections.clinics.slice(0, 1), c.sources)}</div></li>`).join('')}</ul></section>`;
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
  return `<section class="band head"><h1>${esc(c.name_zh)}</h1><p class="term">${esc(c.local_term)}</p><p>${esc(c.summary)}</p></section>
<div class="band toc" style="padding-block:6px">${[...secs.map(k => [k, SEC[k]]), ['lic', '查執照'], ['miss', '還缺什麼'], ['src', '資料來源']].map(([k, t]) => `<button type="button" data-go="${k}">${t}</button>`).join('')}</div>
<section class="band cel"><h2>${STATUS[c.status][0]}</h2><p>${esc(c.status_note)}</p><p><b>公共保險：</b>${esc(c.cover.text)}。</p>
<div class="nums">${c.numbers.map(x => `<div>${num(c, x)}<p>${esc(x.label_zh)}</p><small>${esc(x.note)}${x.note ? '。' : ''}${date(x.as_of)}</small><span class="meta">${cite(x.src, S)}</span></div>`).join('')}</div></section>
<section class="band" id="lic"><h2>查執照</h2>${c.check_licence ? `<p>${ext(c.check_licence.url, c.check_licence.name_zh)}</p><p>${esc(c.check_licence.how)}<span class="meta">${cite(c.check_licence.src, S)}</span></p>` : '<p>沒有找到民眾可以用的公開查詢頁。</p>'}
<h3 style="margin-top:28px">主管和辦理單位</h3><ul class="items">${c.regulator.map(r => `<li><b>${ext(r.url, r.name_zh)}</b>${r.name_local && r.name_local !== r.name_zh ? ` <small>${esc(r.name_local)}</small>` : ''}<br>${esc(r.role)}<span class="meta">${cite(r.src, S)}</span></li>`).join('')}</ul>
${J ? `<h3 style="margin-top:28px">各${c.id === 'ca' ? '省' : '州'}情況</h3><table class="stack"><thead><tr><th>${c.id === 'ca' ? '省' : '州'}</th><th>要不要執照</th><th>人數</th><th>主管機構</th></tr></thead><tbody>${J.map(j => `<tr><th>${esc(j.name_zh)}</th><td data-l="執照">${j.regulated ? '要' : '不要求針灸執照'}</td><td data-l="人數"><span>${j.practitioners ? `${fmt(j.practitioners)}人（${date(j.as_of)}）` : '沒有資料'}<span class="meta">${cite(j.src, S)}</span></span></td><td data-l="主管機構"><span>${esc(j.regulator || '無')}${safe(j.lookup_url) ? `，${ext(j.lookup_url, '查執照')}` : ''}</span></td></tr>`).join('')}</tbody></table><p><small>各地算法不同，不能直接相加。</small></p>` : ''}</section>
${secs.map((k, x) => `<section class="band${x % 2 ? '' : ' cel'}" id="${k}"><h2>${SEC[k]}</h2>${k === 'history' ? `<ul class="items hist">${c.sections[k].map(h => `<li><b>${esc(h.year)}</b><span>${esc(h.text)}<span class="meta">${cite(h.src, S)}</span></span></li>`).join('')}</ul>` : items(c.sections[k], S)}${k === 'clinics' ? `<h3 style="margin-top:28px">官方診所資料</h3><p>${esc(c.clinic_data.text)}<span class="meta">${cite(c.clinic_data.src, S)}</span></p>${safe(c.clinic_data.url) ? `<p>${ext(c.clinic_data.url, '打開官方頁面')}</p>` : ''}${c.id === 'tw' || c.id === 'hk' ? '<p><a href="#clinics">看' + (c.id === 'tw' ? '各縣市診所數' : '18區公營診所地址') + '</a></p>' : ''}` : ''}</section>`).join('')}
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
  document.querySelectorAll('.links a').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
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
