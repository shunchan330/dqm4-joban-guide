// DQM4 スキル派生(進化スキル)表。データ= skillevo_data.js(SE)。モンスター情報は haigou.js の HG_M/HG_SK/BY/earliest/chip/ico を使う
(()=>{
const {esc,norm,ico,chip,earliest,eLabel,detail}=window.HG;
const q=s=>document.querySelector(s);
const SKI={};HG_SK.forEach((s,i)=>SKI[s.n]=i);
const CAT={goku:['🔮','極意(心→極意)'],breath:['🐲','上位ブレス'],stat:['💪','ステータスアップ'],ken:['⚔️','剣技'],sp:['🌟','SPスキル'],guard:['🛡','ガードSP'],egg:['🥚','共闘タマゴ限定'],base:['📗','もとのスキル']};
const CATS=['goku','breath','stat','ken','sp','guard','egg'];
const SEL={};// 組み合わせの選択(スキル名→材料の配列)
const holders=n=>{const i=SKI[n];if(i===undefined)return[];const ms=HG_M.filter(m=>m.sk.includes(i));
  const k=m=>{const e=earliest(m.n);return e?e.l*100+e.b.steps:999};return ms.sort((a,b)=>k(a)-k(b))};
function mats(n){const o=SE[n],h=o&&o.how;if(!h||h.k==='egg')return[];
  if(h.k==='any2')return SEL[n]||h.def;
  return h.s.map((sl,i)=>(SEL[n]&&SEL[n][i])||sl[0]);}
const ic=n=>(CAT[(SE[n]||{}).c]||CAT.base)[0];
function card(n,sub,cls){return `<a class="bkc sev ${cls}" data-se="${esc(n)}"><span class="sevi">${ic(n)}</span><span class="bkn">${esc(n)}</span>${sub?`<span class="bks">${sub}</span>`:''}</a>`}
function mini(n){const ms=holders(n).slice(0,3);return ms.length?`<span class="sevm">${ms.map(m=>ico(m,'sevmi')).join('')}</span><span class="bks">${esc(ms[0].n)}${holders(n).length>1?' ほか':''}</span>`:''}
function node(n,depth,path){
  const o=SE[n];const mx=o?o.mx:0;
  if(!o||!o.how||depth>8||path.includes(n)){// スタート地点
    return card(n,`<b class="sevp">${mx}Pまで振る</b>`+mini(n),'sc');}
  if(o.how.k==='egg')return card(n,`<b class="sevp">${mx}Pまで振る</b><span class="bks">🥚 共闘のタマゴで</span>`,'sc egg');
  const lbl=o.how.k==='pt'?'ポイント進化':'組み合わせ';
  const kids=mats(n).map(m=>`<div class="bkk">${node(m,depth+1,path.concat(n))}<i class="bkf"></i></div>`).join('');
  return `<div class="bkn0"><div class="bkks">${kids}</div><div class="bkme"><span class="bkl">${lbl}</span>${card(n,depth?`<b class="sevp">${mx}Pまで振る</b>`:`最大${mx}P`,depth?'mid':'goal')}</div></div>`;
}
function walk(n,f,path=[]){const o=SE[n];f(n,o);if(o&&o.how&&!path.includes(n))mats(n).forEach(m=>walk(m,f,path.concat(n)))}
function howText(n){const o=SE[n],h=o.how;if(!h)return '';
  if(h.k==='pt'){const m=h.s[0][0];return `「${m}」を<b>${SE[m].mx}P(最大)</b>にして配合。片親で${SE[m].mx}Pでも、両親の合計で${SE[m].mx}Pでも作れる`}
  if(h.k==='any2')return `${h.of.map(x=>`「${x}」`).join('')}のうち<b>どれか2つ</b>を、両方とも最大まで振って配合(1体が2つ持っていても、両親で1つずつでもOK)`;
  if(h.k==='cmb')return h.s.map(sl=>sl.map(x=>`「${x}」`).join('か')).join('と')+`を<b>両方とも最大</b>まで振って配合(1体が両方持っていても、両親で1つずつでもOK)`;
  if(h.k==='egg')return `配合では作れません。${esc(h.where)}のオンライン共闘で手に入るタマゴから、このスキルを持つモンスターがまれに生まれる`;
}
function altUI(top){let h='';walk(top,(n,o)=>{const w=o&&o.how;if(!w)return;
  if(w.k==='any2'){const cur=mats(n);h+=`<div class="seva"><b>${esc(n)}</b> の材料(どれか2つ・タップで入れ替え):<br>${w.of.map(x=>`<a class="hgc ${cur.includes(x)?'on':''}" data-alt="${esc(n)}|${esc(x)}">${cur.includes(x)?'✅ ':''}${esc(x)}</a>`).join(' ')}</div>`}
  if(w.k==='cmb')w.s.forEach((sl,i)=>{if(sl.length<2)return;const cur=mats(n)[i];h+=`<div class="seva"><b>${esc(n)}</b> の材料(どちらか1つ):<br>${sl.map(x=>`<a class="hgc ${cur===x?'on':''}" data-alt="${esc(n)}|${esc(x)}|${i}">${cur===x?'✅ ':''}${esc(x)}</a>`).join(' ')}</div>`})});return h}
let CURN='';
function show(n){
  const o=SE[n];if(!o)return;CURN=n;
  let steps=0,eggs=0;const leaf=[];walk(n,(x,ox)=>{if(ox&&ox.how&&ox.how.k!=='egg')steps++;else if(ox&&ox.how&&ox.how.k==='egg')eggs++;else if(!leaf.includes(x))leaf.push(x)});
  let h=`<div class="hgd"><div class="hgh"><b>${ic(n)} ${esc(n)}</b><span class="note">${(CAT[o.c]||CAT.base)[1]}・最大${o.mx}P</span></div>`;
  if(o.how){
    h+=`<p style="margin:4px 0">🧬 <b>作り方</b>:${howText(n)}</p>`;
    if(o.how.k!=='egg'){
      h+=`<p class="note" style="margin-bottom:2px">🏆 スキル派生のトーナメント表:左のスキルを最大まで振って配合 → 右へ進化。右端が完成(スキル進化の配合だけで<b>${steps}回</b>${eggs?`+共闘タマゴのスキル${eggs}つ`:''})。カードをタップでそのスキルへ。<span class="bkhint">横にスクロールできます →</span></p><div class="bkw">${node(n,0,[])}</div>`;
      h+=altUI(n);
    }
  }else h+=`<p style="margin:4px 0">📗 生まれつき持っているモンスターがいる「もとのスキル」です。最大(${o.mx}P)まで振って配合すると下の派生先になります。</p>`;
  const extra=[];
  if(o.boss)extra.push(`📜 <b>証で直接覚えられる</b>:愁嘆の魔巣(クリア後)の${esc(o.boss)}のドロップ「${esc(n.replace(/SP$/,''))}の証」${o.bunny?'/他国マスターのバニーガールの勝利報酬':''}`);
  if(o.park)extra.push('🎡 スカウトパークで、このスキルを持ったモンスターがまれに出る');
  if(o.note)extra.push('💡 '+esc(o.note));
  if(o.c==='stat'&&/[34]$/.test(n))extra.push('💡 3・4は必要ポイントが一気に増える(各200P)。序盤は1・2で進めて、Lv30〜40の野生モンスターと配合できる頃に3・4を狙うのが楽(Game8)');
  if(extra.length)h+=`<div class="box">${extra.map(x=>`<div>${x}</div>`).join('')}</div>`;
  if(o.to&&o.to.length)h+=`<h3>➡ このスキルから派生できる</h3><div class="hgl">${o.to.map(t=>`<a class="hgc sevc" data-se="${esc(t)}">${ic(t)} ${esc(t)}</a>`).join(' ')}</div>`;
  h+=`<h3>📖 覚える特技・効果</h3><div class="hgsp">${o.t.map(t=>`<span><i>${t[1]}</i>${esc(t[0])}</span>`).join('')}</div>`;
  const ls=o.how?leaf:[n];
  ls.forEach(x=>{const ms=holders(x);if(!ms.length)return;
    h+=`<h3>🎯 「${esc(x)}」を生まれつき持つモンスター(手に入りやすい順)</h3><div class="hgl">${ms.slice(0,12).map(m=>`<div>${chip(m.n)} <span class="note">${eLabel(m.n)}</span></div>`).join('')}${ms.length>12?`<div class="note">ほか${ms.length-12}体</div>`:''}</div>`});
  h+=`<p class="note">配合のとき、材料のスキル自体を子に継承するとポイントが減って進化しないことがあります。配合画面のスキル選択で進化先が候補に出ているか確認してから決定してください。「手に入りやすい順」は🔍配合検索の「今どこまで進んだ?」に合わせています。</p></div>`;
  q('#seout').innerHTML=h;q('#seout').scrollIntoView({behavior:'smooth',block:'start'});
}
function list(c){
  document.querySelectorAll('#secat button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));
  const ns=Object.keys(SE).filter(n=>SE[n].c===c&&(SE[n].how||c==='egg'));
  q('#selist').innerHTML=`<div class="sevg">${ns.map(n=>{const o=SE[n],h=o.how;
    const r=h.k==='pt'?`${h.s[0][0]} ${SE[h.s[0][0]].mx}P`:h.k==='any2'?`${h.of.length}つから2つ`:h.k==='cmb'?h.s.map(s=>s.join('/')).join(' + '):'共闘タマゴ';
    return `<a class="sevb" data-se="${esc(n)}"><b>${esc(n)}</b><small>← ${esc(r)}</small></a>`}).join('')}</div>`;
}
function sug(){
  const v=norm(q('#seq').value),box=q('#sesug');if(!v){box.innerHTML='';return}
  const ss=Object.keys(SE).filter(n=>norm(n).includes(v)).slice(0,16);
  const ms=HG_M.filter(m=>norm(m.n).includes(v)&&m.sk.some(i=>SE[HG_SK[i].n])).slice(0,8);
  box.innerHTML=(ss.length?`<div class="hgl">${ss.map(n=>`<a class="hgc sevc" data-se="${esc(n)}">${ic(n)} ${esc(n)}</a>`).join(' ')}</div>`:'')+
    (ms.length?`<p class="note" style="margin:6px 0 2px">モンスター(持っているスキルの派生先)</p>${ms.map(m=>`<div class="sevmon">${ico(m)}<b>${esc(m.n)}</b> ${m.sk.map(i=>HG_SK[i].n).filter(s=>SE[s]&&SE[s].to).map(s=>`<a class="hgc sevc" data-se="${esc(s)}">${esc(s)} → ${SE[s].to.map(esc).join('・')}</a>`).join(' ')}</div>`).join('')}`:'')+
    (!ss.length&&!ms.length?'<p class="note">見つかりません(派生のあるスキル・そのスキルを持つモンスターで検索できます)</p>':'');
}
document.addEventListener('click',e=>{
  const sec=document.getElementById('skillevo');if(!sec||!sec.contains(e.target))return;
  const a=e.target.closest('[data-alt]');if(a){e.preventDefault();const [n,x,i]=a.dataset.alt.split('|');const h=SE[n].how;
    if(h.k==='any2'){const cur=[...mats(n)];if(!cur.includes(x)){cur.shift();cur.push(x);SEL[n]=cur}}
    else{const cur=[...mats(n)];cur[+i]=x;SEL[n]=cur}
    show(CURN);return}
  const s=e.target.closest('[data-se]');if(s){e.preventDefault();show(s.dataset.se);return}
  const b=e.target.closest('#secat button');if(b){list(b.dataset.c);return}
  const m=e.target.closest('[data-m]');if(m){e.preventDefault();location.hash='#search';setTimeout(()=>detail(m.dataset.m),30);return}
});
q('#seq').addEventListener('input',sug);
q('#seq').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const v=norm(e.target.value);const n=Object.keys(SE).find(n=>norm(n)===v)||Object.keys(SE).find(n=>norm(n).includes(v));if(n)show(n)});
list('goku');
// 🔍配合検索のスキル表示から、派生のあるスキルならこのタブへ飛べるようにする
window.onSkillList=function(i){const n=HG_SK[i].n;if(!SE[n])return;const d=q('#hgout .hgd');if(!d)return;
  const p=document.createElement('p');p.innerHTML=`🧬 <a href="#skillevo" class="sevjump">「${esc(n)}」の派生${SE[n].to?`(→ ${SE[n].to.map(esc).join('・')})`:''}をスキル派生表で見る</a>`;
  p.querySelector('a').addEventListener('click',()=>setTimeout(()=>show(n),30));d.insertBefore(p,d.children[1]);};
window.seShow=show;
})();
