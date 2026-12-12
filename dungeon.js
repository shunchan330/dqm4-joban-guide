// 🏰 ダンジョン攻略(道順の図・謎解きの図・宝箱チェック・ボス対策)。データ= dungeon_data.js(Game8のダンジョン記事から生成)
(function(){
const box=document.getElementById('dgout');if(!box||typeof DG==='undefined')return;
const KEY='dqm4dg';let st=JSON.parse(localStorage.getItem(KEY)||'{}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL={赤:'#e8453c',黄:'#ffd84a',青:'#3b82f6',白:'#f4f4f4',緑:'#34c26a',紫:'#a855f7',橙:'#ff9a3c',オレンジ:'#ff9a3c',黒:'#333',ピンク:'#ff8fc7',水色:'#7cc4ff'};
const ELC={火:'#e8453c',水:'#3b82f6',氷結:'#7cc4ff',氷:'#7cc4ff',電撃:'#ffd84a',雷:'#ffd84a',風:'#7de39a',土:'#c79a5a',地:'#c79a5a',爆発:'#ff9a3c',光:'#fff4b0',闇:'#a855f7',毒:'#9acd32'};
function weak(w){return String(w||'').split(/[・、,／/ ]+/).filter(Boolean).map(x=>{const c=Object.keys(ELC).find(k=>x.includes(k));return `<span class="dgel" style="background:${c?ELC[c]:'#bbb'}">${esc(x)}</span>`}).join('')}
function colorSeq(g){
 return `<div class="dgseq">${g.seq.map((c,i)=>{const k=Object.keys(COL).find(k=>String(c).includes(k));return `${i?'<span class="dgar">▶</span>':''}<span class="dgsw" style="background:${k?COL[k]:'#888'};color:${['白','黄'].includes(k)?'#000':'#fff'}"><small>${i+1}</small>${esc(c)}</span>`}).join('')}</div>`;
}
function orderSeq(g){
 return `<ol class="dgord">${g.seq.map((s,i)=>`<li><span class="dgn">${'①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮'[i]||i+1}</span>${esc(s)}</li>`).join('')}</ol>`;
}
function gimmick(g,d,gi){
 const id=`${d.id}:g${gi}`,done=st[id];
 const body=g.type==='color'&&g.seq&&g.seq.length?colorSeq(g):g.type==='order'&&g.seq&&g.seq.length?orderSeq(g):'';
 return `<div class="dggm ${done?'done':''}"><div class="dggt"><label><input type="checkbox" data-k="${id}" ${done?'checked':''}> 🧩 ${esc(g.title)}</label></div>${body}${g.note?`<p class="note" style="margin:4px 0 0">${esc(g.note)}</p>`:''}</div>`;
}
// 道順の図: 入口 → 各階(やること番号つき) → ボス
function route(d){
 const fl=d.floors||[];let n=0;
 const nodes=fl.map((f,i)=>`<div class="dgfl"><div class="dgfh">${esc(f.name)}</div><ol class="dgst">${(f.steps||[]).map(s=>`<li><span class="dgsn">${++n}</span>${esc(s)}</li>`).join('')}</ol>${f.items&&f.items.length?`<div class="dgit">💰 ${f.items.map(esc).join('・')}</div>`:''}</div>${i<fl.length-1?'<div class="dgdown">▼</div>':''}`).join('');
 const boss=(d.bosses||[]).map(b=>esc(b.name)).join(' → ');
 return `<div class="dgroute"><div class="dgent">🚪 入口${d.root?`<small>🌳 生命樹の根:${esc(d.root)}</small>`:''}</div><div class="dgdown">▼</div>${nodes}${boss?`<div class="dgdown">▼</div><div class="dgboss">👹 ボス:${boss}</div>`:''}</div>`;
}
function bossCard(b){
 return `<div class="dgbc"><div class="dgbh"><b>👹 ${esc(b.name)}</b> <span class="boss">${esc(b.lv)}</span>${b.hp?` <span class="note">HP ${esc(b.hp)}</span>`:''}</div>${b.weak?`<div class="dgwk">弱点 ${weak(b.weak)}</div>`:''}<ul>${(b.tips||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${b.party?`<div class="note">🛡 攻略班のパーティ:${esc(b.party)}</div>`:''}</div>`;
}
function treasures(d){
 const t=d.treasures||[];if(!t.length)return'';
 const got=t.filter((x,i)=>st[`${d.id}:t${i}`]).length;
 return `<details class="dgsub"><summary>💰 宝箱 <span class="flc">${got} / ${t.length}</span></summary><ul class="chk dgtl">${t.map((x,i)=>{const k=`${d.id}:t${i}`;return `<li data-k="${k}" class="${st[k]?'done':''}"><input type="checkbox" ${st[k]?'checked':''}><div><b>${esc(x.item)}</b><span class="d">${esc(x.where)}</span></div></li>`}).join('')}</ul>${d.medals?`<p class="note">🏅 ちいさなメダル:${esc(d.medals)}</p>`:''}</details>`;
}
function monsters(d){
 const m=d.monsters||[];if(!m.length)return'';
 return `<details class="dgsub"><summary>👾 出てくるモンスター(${m.length})</summary><div class="hgl" style="margin-top:6px">${m.map(x=>{const h=typeof HG_M!=='undefined'&&HG_M.find(y=>y.n===x.name);const rk=x.rank||(h&&h.r)||'';const ic=h&&window.HG&&HG.ico?HG.ico(h):'';return `<a class="hgc dgmon" data-q="${esc(x.name)}">${ic}${esc(x.name)}${rk?`<i class="rk">${esc(rk)}</i>`:''}${x.note?` <small class="note">${esc(x.note)}</small>`:''}</a>`}).join('')}</div><p class="note">名前をタップ→🔍配合検索でそのモンスターを表示</p></details>`;
}
function maps(d){
 const m=d.map_images||[];if(!m.length)return'';
 return `<details class="dgsub"><summary>🗺 マップ画像(${m.length}枚・Game8)</summary>${m.map(x=>`<div class="flm"><div class="flmt">${esc(x.label)}</div><a href="${esc(x.url)}" target="_blank" rel="noopener"><img class="dgmap" src="${esc(x.url.replace(/\/(original|show)$/,'/show'))}" alt="${esc(x.label)}" loading="lazy" referrerpolicy="no-referrer"></a></div>`).join('')}<p class="note">画像はGame8のものを直接表示しています(タップで大きく)。</p></details>`;
}
function card(d){
 const clr=st[d.id+':clear'];
 return `<details class="dgc ${clr?'clr':''}" id="dg-${d.id}" ${clr?'':'open'}><summary><span class="dgno">${d.order}</span><b>${esc(d.name)}</b> <span class="kei">${esc(d.region)}</span> <span class="boss">${esc(d.lv)}</span>${clr?' <span class="y">✅ クリア</span>':''}</summary>
 <p class="note" style="margin:6px 0">📍 ${esc(d.access)}</p>
 <div class="dgg"><div>${route(d)}</div><div>${(d.gimmicks||[]).map((g,i)=>gimmick(g,d,i)).join('')}${(d.bosses||[]).map(bossCard).join('')}</div></div>
 ${treasures(d)}${monsters(d)}${maps(d)}
 ${d.conflicts&&d.conflicts.length?`<div class="note dgcf">⚠️ ${d.conflicts.map(esc).join('/')}</div>`:''}
 ${d.after?`<div class="tip" style="margin:8px 0 4px">🎉 クリア後:${esc(d.after)}</div>`:''}
 <label class="dgclr"><input type="checkbox" data-k="${d.id}:clear" ${clr?'checked':''}> このダンジョンをクリアした</label> <a class="note" href="${esc(d.src)}" target="_blank" rel="noopener">出典:Game8</a>
 </details>`;
}
function render(){
 const open=new Set([...box.querySelectorAll('details[open]')].map(x=>x.id||x.dataset.o));
 const done=DG.filter(d=>st[d.id+':clear']).length;
 document.getElementById('dgidx').innerHTML=DG.map(d=>`<a class="dgix ${st[d.id+':clear']?'ok':''}" href="#dg-${d.id}" data-go="${d.id}"><small>${esc(d.region)}</small>${esc(d.name)}</a>`).join('<span class="dgar">▶</span>');
 document.getElementById('dgpg').style.width=(done/DG.length*100)+'%';
 document.getElementById('dgpgt').textContent=done+' / '+DG.length+' クリア';
 const first=box.childElementCount===0;
 box.innerHTML=DG.map(card).join('');
 if(!first){box.querySelectorAll('details').forEach((x,i)=>{const k=x.id||('o'+i);x.dataset.o=k;x.open=open.has(k)})}
 else box.querySelectorAll('details').forEach((x,i)=>{if(!x.id)x.dataset.o='o'+i});
}
function toggle(k){st[k]=!st[k];if(!st[k])delete st[k];save();render()}
box.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k){toggle(k)}});
box.addEventListener('click',e=>{
 const li=e.target.closest('li[data-k]');if(li&&e.target.tagName!=='INPUT'){e.preventDefault();toggle(li.dataset.k);return}
 if(li&&e.target.tagName==='INPUT'){toggle(li.dataset.k);e.preventDefault();return}
 const m=e.target.closest('.dgmon');if(m){e.preventDefault();const n=m.dataset.q;location.hash='#search';setTimeout(()=>{const hit=typeof HG_M!=='undefined'&&HG_M.find(x=>x.n===n);if(hit&&window.HG&&HG.detail){HG.detail(n)}else{const q=document.getElementById('hgq');if(q){q.value=n;q.dispatchEvent(new Event('input'))}}},50)}
});
document.getElementById('dgidx').addEventListener('click',e=>{const a=e.target.closest('a[data-go]');if(!a)return;e.preventDefault();const t=document.getElementById('dg-'+a.dataset.go);if(t){t.open=true;t.scrollIntoView({behavior:'smooth',block:'start'})}});
render();
})();
