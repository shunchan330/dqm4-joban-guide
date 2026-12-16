// DQM4 配合検索(haigou_data.js を使う)
(function(){
const $=s=>document.querySelector(s);
const BY={};HG_M.forEach(m=>BY[m.n]=m);
const CUR={};HG_CUR.forEach(c=>CUR[c.n]=c);
const FAM=['スライム','ドラゴン','自然','魔獣','物質','悪魔','ゾンビ','???'];
const RANKS=['G','F','E','D','C','B','A','S','X'];
const PH=['','序盤(カレキ〜マルタ)','中盤(タイボク〜ジュヒョウ)','終盤(タイジュ〜魔界)','クリア後'];
const PROGN=['','カレキ地方','マルタ地方','タイボク地方','ジュヒョウ地方','タイジュ地方','魔界','クリア後(全部)'];
const STN=['手持ち','カレキ地方','マルタ地方','タイボク地方','ジュヒョウ地方','タイジュ地方','魔界','その他'];
const REG={'カレキ地方':1,'荒れ地の洞くつ':1,'沈黙のほこら':1,'カレキの町':1,'マルタ地方':2,'うずしお海底':2,'沈没船':2,'トコナッツ海岸':2,'タイボク地方':3,'からくり屋敷':3,'ジュヒョウ地方':4,'わざわいの塔':4,'タイジュ地方':5,'パインパレス':5,'豊作の神殿':5,'魔界':6};
const OWN_KEY='dqm4own';
let OWN=new Set(JSON.parse(localStorage.getItem(OWN_KEY)||'[]'));
const norm=s=>(s||'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s・]/g,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HARD=n=>/メタル|はぐれ|ゴールデン/.test(n);// メタル系は逃げやすくスカウトが大変 → 配合3回分として扱う
const stageOf=loc=>{const r=loc.split('-')[0];return REG[r]||7};
// スカウトの手間: 強敵=配合4回分、タル・草むら限定=1回分、メタル系=3回分
const locExtra=l=>/強敵/.test(l)?4:(/限定/.test(l)?1:0);

// ---- 最短ルート計算 ----
// 進行度(どの地方まで進んだか)ごとに、そこまでで捕まえられる仲間だけを使って「配合回数が一番少ない」ルートを求める
const PROG_KEY='dqm4prog';
let PROG=+(localStorage.getItem(PROG_KEY)||7);
let BESTS={},BEST={};
const better=(a,b)=>!b||a.steps<b.steps||(a.steps===b.steps&&a.st<b.st);
function computeLimit(lim){
  const B={};
  HG_M.forEach(m=>{
    if(OWN.has(m.n)){B[m.n]={st:0,steps:0,how:{t:'own'}};return}
    let bl=null,bv=1e9;(m.sc||[]).forEach(l=>{if(stageOf(l)>lim)return;const v=locExtra(l)*10+stageOf(l);if(v<bv){bv=v;bl=l}});
    if(bl)B[m.n]={st:stageOf(bl),steps:locExtra(bl)+(HARD(m.n)?3:0),how:{t:'scout',loc:bl,hard:HARD(m.n)}};
  });
  let FS={};
  const rebuild=()=>{FS={};HG_M.forEach(m=>{if(m.boss||m.col||!B[m.n])return;(FS[m.f]=FS[m.f]||[]).push(m)});for(const f in FS)FS[f].sort((a,b)=>better(B[a.n],B[b.n])?-1:1)};
  const famAny=(f,ex,maxR)=>{for(const m of FS[f]||[]){if(m.n===ex)continue;if(maxR&&RANKS.indexOf(m.r)>RANKS.indexOf(maxR))continue;return{...B[m.n],pick:m.n}}return null};
  const famRank=(f,r,ex)=>{for(const m of FS[f]||[]){if(m.n===ex||m.r!==r)continue;return{...B[m.n],pick:m.n}}return null};
  const tok=(t,ex)=>{t=t.trim();if(BY[t])return B[t]?{...B[t],pick:t}:null;const f=t.replace(/系$/,'');return FAM.includes(f)?famAny(f,ex):null};
  const combine=ps=>ps.some(p=>!p)?null:{st:Math.max(...ps.map(p=>p.st)),steps:ps.reduce((a,p)=>a+p.steps,0)+1};
  for(let it=0;it<40;it++){
    rebuild();let ch=false;
    for(const m of HG_M){
      if(OWN.has(m.n))continue;
      const cand=[];
      (m.sp||[]).forEach(rc=>{const ps=rc.split('×').map(x=>tok(x,m.n));const c=combine(ps);if(c)cand.push({...c,how:{t:'sp',rc,ps:ps.map(p=>p.pick)}})});
      (m.q||[]).forEach(rc=>{const ps=rc.split('×').map(x=>tok(x,m.n));const c=combine(ps);if(c)cand.push({...c,how:{t:'q',rc,ps:ps.map(p=>p.pick)}})});
      (m.kt||[]).forEach(rc=>{const [a,b]=rc.split('×').map(x=>x.trim().replace(/系$/,''));
        [[famRank(a,m.r,m.n),famAny(b,m.n,m.r)],[famAny(a,m.n,m.r),famRank(b,m.r,m.n)]].forEach(ps=>{const c=combine(ps);if(c)cand.push({...c,how:{t:'kt',rc,ps:ps.map(p=>p.pick)}})})});
      for(const c of cand){if(better(c,B[m.n])){B[m.n]=c;ch=true}}
    }
    if(!ch)break;
  }
  return B;
}
function compute(){BESTS={};for(let l=1;l<=7;l++)BESTS[l]=computeLimit(l);BEST=BESTS[PROG]}
function bestLoc(m){let b=null,bv=1e9;(m.sc||[]).forEach(l=>{const v=locExtra(l)*10+stageOf(l);if(v<bv){bv=v;b=l}});return b}

// ---- 表示部品 ----
const famCls=f=>'k'+(FAM.indexOf(f)+1);
const FAMI={'スライム':'💧','ドラゴン':'🐉','自然':'🌿','魔獣':'🐾','物質':'⚙️','悪魔':'😈','ゾンビ':'💀','???':'❓'};
const famTag=(f,cls='kei')=>`<span class="${cls} ${famCls(f)}">${FAMI[f]||''}${esc(f)}</span>`;
// モンスター画像(GameWith図鑑のアイコンを直接読み込み・サイトには置かない)
const IMG=m=>m&&m.i?`https://img.gamewith.jp/article_tools/monsters4/gacha/monster_${m.i}.png`:'';
function ico(m,cls='hgi'){const u=IMG(m);return u?`<img class="${cls}" src="${u}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}
function chip(n,extra=''){const m=BY[n];if(!m)return `<span class="hgc x">${esc(n)}</span>`;const c=CUR[n];
  return `<a class="hgc ${c?(c.star?'star':'rec'):''} ${OWN.has(n)?'own':''}" data-m="${esc(n)}">${ico(m)}${esc(n)}<i class="rk">${m.r}</i><i class="kfi" title="${esc(m.f)}系">${FAMI[m.f]||''}</i>${extra}</a>`}
function recipeHTML(rc,childRank){return rc.split('×').map(t=>{t=t.trim();if(BY[t])return chip(t);return `<span class="hgc fam">${esc(t)}</span>`}).join('<span class="op">×</span>')}
// スカウト場所 → GameWith のマップページ(モンスター別の直リンクは無いので、地方/ダンジョンのページを開いて絞り込む)
const MAPP={'荒れ地の洞くつ':590081,'沈黙のほこら':590080,'うずしお海底':591527,'沈没船':590794,'からくり屋敷':590808,'わざわいの塔':590830,'パインパレス':590898,'豊作の神殿':590945,'トコナッツ海岸':591525,'カレキ地方':590082,'マルタ地方':591359,'タイボク地方':592096,'ジュヒョウ地方':592097,'タイジュ地方':592098,'魔界':591255};
function mapURL(l){const [reg,area='']=l.split('(')[0].split('-');for(const k in MAPP){if(k!==reg&&area.startsWith(k))return 'https://gamewith.jp/monsters4/'+MAPP[k]}return MAPP[reg]?'https://gamewith.jp/monsters4/'+MAPP[reg]:''}
function mapLink(l){const g=l.match(/[/(]([^/()]+)限定/);if(g)return ` <span class="note">🔎 ${esc(g[1])}を調べると出る(地図のピンなし)</span>`;const u=mapURL(l);return u?` <a class="maplink" href="${u}" target="_blank" rel="noopener">🗺 地図</a>`:''}
function locHTML(m){return (m.sc||[]).map(l=>`<li>${esc(l.replace('-',' ・ '))}${mapLink(l)}</li>`).join('')+((m.sc||[]).some(l=>mapURL(l)&&!/限定/.test(l))?`<li class="note" style="list-style:none">🗺 を押すとGameWithのマップが開きます。地図右上の「モンスター絞り込み」で <b>${m.no?'No.'+m.no+' ':''}${esc(m.n)}</b> を選ぶと、出る場所にピンが立ちます。</li>`:'')}

function treeHTML(n,depth,path){
  const m=BY[n],b=BEST[n];
  if(!m)return `<li>${esc(n)}</li>`;
  if(!b)return `<li>${chip(n)} <span class="note">ルートが見つかりません(配合表で確認)</span></li>`;
  if(b.how.t==='own')return `<li>${chip(n)} <span class="hgt own">手持ち</span></li>`;
  if(b.how.t==='scout'){const best=b.how.loc;return `<li>${chip(n)} <span class="hgt sc">スカウト</span> <span class="note">${esc(best.replace('-',' ・ '))}${b.how.hard?'(逃げやすいので後ろから)':''}${/強敵/.test(best)?' ⚠️強敵=育ってから':''}</span>${mapLink(best)}</li>`}
  if(depth>14||path.includes(n))return `<li>${chip(n)} …</li>`;
  const lbl={sp:'特殊配合',q:'4体配合',kt:`系統配合(どちらかが${m.r}ランク)`}[b.how.t];
  const kids=b.how.ps.map(p=>treeHTML(p,depth+1,path.concat(n))).join('');
  return `<li><details ${depth<3?'open':''}><summary>${chip(n)} <span class="hgt kt">${lbl}</span> <span class="note">${esc(b.how.rc)}</span></summary><ul>${kids}</ul></details></li>`;
}
// トーナメント表(左=集める素材 → 右=完成)
function bkCard(n,sub,cls=''){const m=BY[n];return `<a class="bkc ${cls}" data-m="${esc(n)}">${ico(m,'bki')}<span class="bkn">${esc(n)}</span>${m?`<span class="bkrf"><i class="rk">${m.r}</i>${famTag(m.f,'kei bkfam')}</span>`:''}${sub?`<span class="bks">${sub}</span>`:''}</a>`}
let STOP=null;// endgame.js 用: ここに入ったモンスターは枝を伸ばさない
function bkHTML(n,depth,path){
  const m=BY[n],b=BEST[n];
  if(depth>0&&STOP&&STOP.has(n))return bkCard(n,'👑 別の表で','own');
  if(!m||!b)return bkCard(n,'ルート不明','x');
  if(b.how.t==='own')return bkCard(n,'✅ 手持ち','own');
  if(b.how.t==='scout'){const l=b.how.loc;return bkCard(n,'🎯 '+esc(l.replace(/^[^-]*-/,'').replace(/\(.*\)/,''))+(/強敵/.test(l)?' ⚠️強敵':''),'sc')}
  if(depth>14||path.includes(n))return bkCard(n,'…');
  const lbl={sp:'特殊配合',q:'4体配合',kt:'系統配合'}[b.how.t];
  const kids=b.how.ps.map(p=>`<div class="bkk">${bkHTML(p,depth+1,path.concat(n))}<i class="bkf"></i></div>`).join('');
  return `<div class="bkn0"><div class="bkks">${kids}</div><div class="bkme"><span class="bkl">${lbl}</span>${bkCard(n,'',depth===0?'goal':'mid')}</div></div>`;
}
function leaves(n,acc,path){const b=BEST[n];if(!b)return;if(path.length&&STOP&&STOP.has(n)){acc[n]=(acc[n]||0)+1;return}if(b.how.t==='scout'||b.how.t==='own'||path.includes(n)||path.length>14){acc[n]=(acc[n]||0)+1;return}b.how.ps.forEach(p=>leaves(p,acc,path.concat(n)))}

function makesFrom(n){
  const m=BY[n],out=[];
  HG_M.forEach(x=>{[...(x.sp||[]).map(r=>['特殊',r]),...(x.q||[]).map(r=>['4体',r])].forEach(([k,r])=>{const ts=r.split('×').map(s=>s.trim());if(ts.includes(n))out.push({x,k,r,named:1});else if(k==='特殊'&&ts.includes(m.f+'系'))out.push({x,k,r,named:0})})});
  out.sort((a,b)=>RANKS.indexOf(b.x.r)-RANKS.indexOf(a.x.r));
  return out;
}

function sbHTML(sb){
  const li=a=>a.map((x,i)=>{const [k,v]=x.split(' — ');return `<li><b>${i+1}枠目 ${esc(k)}</b>${v?`<br><small>${esc(v)}</small>`:''}</li>`}).join('');
  const col=(t,a)=>a&&a.length?`<div class="sbcol"><b>${t}</b><ul class="sbl">${li(a)}</ul></div>`:'';
  return `<h3>⚔ おすすめスキル構成(3枠)</h3><div class="box"><div class="sbw">${col('まずはこれ(中盤までに作れる)',sb.now)}${col('最終形',sb.end)}</div>${sb.m?`<p class="note">💡 ${esc(sb.m)}</p>`:''}<p class="note">スキルは配合で3つまで。( )の数字=覚えるのに必要なスキルポイント。人それぞれの好みもあるので目安としてどうぞ。作り方は下の「スキル構成の考え方」へ。</p></div>`;
}
function detail(n){
  const m=BY[n];if(!m)return;
  const c=CUR[n],b=BEST[n];
  let h=`<div class="hgd"><div class="hgh">${ico(m,'hgbig')}<b>${esc(n)}</b><span class="rk">${m.r}ランク</span><span class="kei ${famCls(m.f)}">${FAMI[m.f]||""}${esc(m.f)}系</span>${m.boss?'<span class="kei">ボス</span>':''}
   <button class="hgown ${OWN.has(n)?'on':''}" data-own="${esc(n)}">${OWN.has(n)?'✅ 持ってる':'＋ 持ってるに追加'}</button></div>`;
  if(c){h+=`<div class="${c.star?'card best':'card'}" style="margin:8px 0">${c.star?'<span class="tag">最優先級</span>':''}<b>${PH[c.ph]}のおすすめ|${esc(c.role)}</b><p>${esc(c.why)}</p>${c.inherit?`<p>🧬 <b>継承・スキル</b>:${esc(c.inherit)}</p>`:''}${c.tip?`<p>📝 ${esc(c.tip)}</p>`:''}</div>`}
  if(c&&c.sb)h+=sbHTML(c.sb);
  // 入手方法
  h+=`<h3>📍 入手方法</h3>`;
  if(m.sc)h+=`<div class="box"><b>スカウトできる場所</b><ul>${locHTML(m)}</ul></div>`;
  if(m.sp)h+=`<div class="box"><b>特殊配合</b>${m.sp.map(r=>`<div class="mix">${recipeHTML(r)}</div>`).join('')}</div>`;
  if(m.kt)h+=`<div class="box"><b>系統配合</b> <span class="note">どちらかの親が${m.r}ランクのとき(目安)。系統さえ合えば何でもOK</span>${m.kt.map(r=>`<div class="mix">${recipeHTML(r)}</div>`).join('')}</div>`;
  if(m.q)h+=`<div class="box"><b>4体配合</b> <span class="note">祖先4体の組み合わせ。間の親は何でもOK</span>${m.q.map(r=>`<div class="mix">${recipeHTML(r)}</div>`).join('')}</div>`;
  if(m.o)h+=`<p class="note">その他:${m.o.map(esc).join(' / ')}</p>`;
  // 最短ルート
  h+=`<h3>🧭 持っていないときの作り方(最短ルート)</h3>`;
  h+=`<p class="note">進行度「<b>${PROGN[PROG]}</b>」で計算中(上の検索欄の下で変更)</p>`;
  let useL=PROG,bb0=BEST[n];
  if(!bb0){for(let l=PROG+1;l<=7;l++){if(BESTS[l][n]){useL=l;bb0=BESTS[l][n];break}}}
  if(!bb0)h+=`<p class="note">この図鑑データだけではルートを組めませんでした。<a href="https://game8.jp/dqm4/841940" target="_blank" rel="noopener">Game8の樹形図ツール</a>で確認してください。</p>`;
  else if(bb0.how.t==='own')h+=`<p>手持ちにいます。</p>`;
  else{
    const keep=BEST;BEST=BESTS[useL];
    if(useL!==PROG)h+=`<div class="warn">今の進行度では素材がそろいません。<b>${STN[useL]}</b>まで進むと作れます(そのときのルートを表示)。</div>`;
    const acc={};leaves(n,acc,[]);
    h+=`<p>${bb0.how.t==='scout'?'スカウトで仲間にできます':`配合 約<b class="gold">${bb0.steps}</b>回(素材は${STN[bb0.st]}までで集まる)`}。</p>`;
    if(bb0.how.t!=='scout'){
      h+=`<div class="box"><b>集める仲間</b><div class="hgl">${Object.entries(acc).map(([k,v])=>{const bb=BEST[k];const where=!bb?'':bb.how.t==='scout'?bb.how.loc.replace('-',' ・ '):bb.how.t==='own'?'手持ち':'(下の図で確認)';return `<div>${chip(k)} ×${v} <span class="note">${esc(where)}</span></div>`}).join('')}</div></div>`;
      h+=`<p class="note" style="margin-bottom:2px">🏆 配合トーナメント表:左の素材から順に配合して、右端が完成。カードをタップでそのモンスターの詳細へ。${'<span class="bkhint">横にスクロールできます →</span>'}</p><div class="bkw">${bkHTML(n,0,[])}</div><details class="note"><summary>リストで見る</summary><ul class="hgtree">${treeHTML(n,0,[])}</ul></details><p class="note">素材は全部Lv10以上(スキルポイントが入るLv11推奨)で配合。「〇〇系」は例として一番手に入りやすいものを入れています。系統配合はランクの組み合わせで結果が変わるので、配合画面の予想で確認してください。「持ってる」を付けたモンスターはそこから計算し直します。</p>`;
    }
    BEST=keep;
  }
  // スキル
  h+=`<h3>🎯 スキル(生まれつき)</h3>`;
  h+=m.sk.map(i=>{const s=HG_SK[i];return `<details class="box"><summary><b>${esc(s.n)}</b> <a class="hgsk" data-sk="${i}">このスキルを持つモンスター</a></summary><div class="hgsp">${s.t.map(t=>`<span><i>${t[1]}</i>${esc(t[0])}</span>`).join('')}</div></details>`}).join('');
  h+=`<h3>✨ 特性</h3><table><tr><th>Lv1</th><th>Lv20</th><th>Lv40</th></tr><tr>${m.ab.map(a=>`<td title="${esc(HG_AB[a]||'')}">${esc(a)}</td>`).join('')}</tr></table>`;
  if(m.abl&&m.abl.length)h+=`<p class="note">Lサイズで追加:${m.abl.map(a=>`<span title="${esc(HG_AB[a]||'')}">${esc(a)}</span>`).join(' / ')}(特性は配合で引き継げません)</p>`;
  // 進化先
  const mk=makesFrom(n);
  h+=`<h3>🔼 ここから作れる(進化先)</h3>`;
  const nm=mk.filter(o=>o.named),fm=mk.filter(o=>!o.named);
  h+=nm.length?`<div class="hgl">${nm.map(o=>`<div>${chip(o.x.n)} <span class="note">= ${esc(o.r)}${o.k==='4体'?'(4体配合)':''}</span></div>`).join('')}</div>`:'<p class="note">このモンスターを名指しする特殊配合はありません。</p>';
  if(fm.length)h+=`<details class="box"><summary>「${esc(m.f)}系なら何でもOK」の特殊配合(${fm.length}件)</summary><div class="hgl">${fm.map(o=>`<div>${chip(o.x.n)} <span class="note">= ${esc(o.r)}</span></div>`).join('')}</div></details>`;
  h+=`<p class="note">系統配合では「${esc(m.f)}系」の素材としても使えます。</p>`;
  h+=`<p class="note">データ:<a href="https://gamewith.jp/monsters4/563338" target="_blank" rel="noopener">GameWith 図鑑</a>/おすすめ・継承メモは攻略動画と攻略サイトのまとめ</p></div>`;
  $('#hgout').innerHTML=h;
  $('#hgout').scrollIntoView({behavior:'smooth',block:'start'});
}

function earliest(n){for(let l=1;l<=7;l++)if(BESTS[l][n])return{l,b:BESTS[l][n]};return null}
const eLabel=n=>{const e=earliest(n);return e?(e.b.how.t==='scout'?'スカウト':e.b.how.t==='own'?'手持ち':'配合')+'・'+STN[e.l]+'〜':''};
function skillList(i){
  const s=HG_SK[i];const ms=HG_M.filter(m=>m.sk.includes(i));
  ms.sort((a,b)=>{const x=earliest(a.n),y=earliest(b.n);return (x?x.l*100+x.b.steps:999)-(y?y.l*100+y.b.steps:999)});
  $('#hgout').innerHTML=`<div class="hgd"><div class="hgh"><b>スキル「${esc(s.n)}」</b></div><div class="hgsp">${s.t.map(t=>`<span><i>${t[1]}</i>${esc(t[0])}</span>`).join('')}</div>
  <h3>このスキルを生まれつき持つモンスター(手に入りやすい順)</h3><div class="hgl">${ms.map(m=>{const b=BEST[m.n];return `<div>${chip(m.n)} <span class="note">${eLabel(m.n)}</span></div>`}).join('')}</div>
  <p class="note">配合のとき、親のスキルから3つまで子に引き継げます。持っているモンスターを親にすれば、ほかの子にも覚えさせられます。</p></div>`;
  $('#hgout').scrollIntoView({behavior:'smooth',block:'start'});
  if(window.onSkillList)window.onSkillList(i);
}

function suggest(){
  const q=norm($('#hgq').value);const box=$('#hgsug');
  if(!q){box.innerHTML='';return}
  const ms=HG_M.filter(m=>norm(m.n).includes(q)).slice(0,24);
  const ss=HG_SK.map((s,i)=>[s,i]).filter(([s])=>norm(s.n).includes(q)).slice(0,8);
  const ts=[];HG_SK.forEach((s,i)=>s.t.forEach(t=>{if(norm(String(t[0])).includes(q)&&ts.length<10&&!ts.find(x=>x[0]===t[0]&&x[1]===i))ts.push([t[0],i,t[1]])}));
  box.innerHTML=(ms.length?`<div class="hgl">${ms.map(m=>`<div>${chip(m.n)}</div>`).join('')}</div>`:'')+
   (ss.length?`<p class="note" style="margin:6px 0 2px">スキル</p>${ss.map(([s,i])=>`<a class="hgc fam hgsk" data-sk="${i}">🎯 ${esc(s.n)}</a>`).join(' ')}`:'')+
   (ts.length?`<p class="note" style="margin:6px 0 2px">特技(覚えるスキル)</p>${ts.map(([t,i,sp])=>`<a class="hgc fam hgsk" data-sk="${i}">${esc(t)} ← ${esc(HG_SK[i].n)} ${sp}</a>`).join(' ')}`:'')+
   (!ms.length&&!ss.length&&!ts.length?'<p class="note">見つかりません(ひらがな・カタカナどちらでもOK)</p>':'');
}

function recList(ph){
  document.querySelectorAll('#hgph button').forEach(b=>b.classList.toggle('on',+b.dataset.ph===ph));
  const cs=HG_CUR.filter(c=>c.ph===ph);
  $('#hgrec').innerHTML=`<div class="cards">${cs.map(c=>{const m=BY[c.n],b=BEST[c.n];return `<div class="card ${c.star?'best':''} hgcard" data-m="${esc(c.n)}">${c.star?'<span class="tag">最優先級</span>':''}${ico(m,'hgci')}<b class="t">${esc(c.n)}</b><span class="rk">${m.r}</span><span class="kei ${famCls(m.f)}">${FAMI[m.f]||""}${esc(m.f)}</span><p class="note" style="margin:2px 0">${esc(c.role)}${eLabel(c.n)?'|'+eLabel(c.n):''}</p><p>${esc(c.why)}</p></div>`}).join('')}</div>`;
}

function ownView(){
  const arr=[...OWN];
  const can=[];
  if(arr.length){HG_M.forEach(m=>{(m.sp||[]).forEach(r=>{const ts=r.split('×').map(s=>s.trim());
    const ok=ts.every((t,ix)=>{if(BY[t])return OWN.has(t)&&(ts.indexOf(t)===ix||arr.filter(a=>a===t).length>0);const f=t.replace(/系$/,'');return arr.some(a=>BY[a].f===f)});
    if(ok&&!OWN.has(m.n))can.push([m,r])})});}
  can.sort((a,b)=>RANKS.indexOf(b[0].r)-RANKS.indexOf(a[0].r));
  $('#hgownv').innerHTML=arr.length?`<div class="hgl">${arr.map(n=>`<div>${chip(n)} <a class="hgx" data-del="${esc(n)}">×</a></div>`).join('')}</div>
   <h3>手持ちで作れる特殊配合(${can.length}件)</h3>${can.length?`<div class="hgl">${can.slice(0,60).map(([m,r])=>`<div>${chip(m.n)} <span class="note">= ${esc(r)}</span></div>`).join('')}</div>`:'<p class="note">まだありません。系統配合はゲーム内の「検索配合」(配合画面で＋ボタン)が便利です。</p>'}
   <p class="note">同じモンスター2体が必要な配合(例:プロトキラー × プロトキラー)は、2体いるか確認してください。</p>`
   :'<p class="note">モンスターの詳細で「＋ 持ってるに追加」を押すと、ここに並びます(この端末に保存)。最短ルートも手持ちから計算し直します。</p>';
}

function saveOwn(){localStorage.setItem(OWN_KEY,JSON.stringify([...OWN]));compute();ownView();}

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-m]');if(a&&document.getElementById('search').contains(a)){e.preventDefault();detail(a.dataset.m);return}
  const s=e.target.closest('[data-sk]');if(s){e.preventDefault();skillList(+s.dataset.sk);return}
  const o=e.target.closest('[data-own]');if(o){const n=o.dataset.own;OWN.has(n)?OWN.delete(n):OWN.add(n);saveOwn();detail(n);return}
  const d=e.target.closest('[data-del]');if(d){OWN.delete(d.dataset.del);saveOwn();return}
  const p=e.target.closest('#hgph button');if(p){recList(+p.dataset.ph)}
});
$('#hgq').addEventListener('input',suggest);
$('#hgprog').value=PROG;$('#hgprog').addEventListener('change',e=>{PROG=+e.target.value;localStorage.setItem(PROG_KEY,PROG);BEST=BESTS[PROG];const h=$('#hgout .hgh b');if(h)detail(h.textContent)});
$('#hgq').addEventListener('keydown',e=>{if(e.key==='Enter'){const q=norm(e.target.value);const m=HG_M.find(m=>norm(m.n)===q)||HG_M.find(m=>norm(m.n).includes(q));if(m)detail(m.n)}});
compute();recList(1);ownView();
window.HG_detail=detail;
// ページ内(④おすすめ配合・ストーリー等)のモンスター名にも画像を付ける
{
  const names=HG_M.filter(m=>m.i).map(m=>m.n).sort((a,b)=>b.length-a.length);
  document.querySelectorAll('section:not(#search) .pill, section:not(#search) .card b.t').forEach(el=>{
    if(el.querySelector('img'))return;const t=el.textContent.trim();
    const n=names.find(n=>t.startsWith(n)&&!/^[ぁ-んァ-ヶー一-龠]/.test(t.slice(n.length)));
    if(n)el.insertAdjacentHTML('afterbegin',ico(BY[n],el.matches('.pill')?'hgi':'hgci'));
  });
}
// 指定した進行度での最短ルート(endgame.js から使う)
function routeAt(n,l,stop){const keep=BEST;BEST=BESTS[l];STOP=stop||null;const b=BEST[n];let html='';const acc={};if(b&&b.how.t!=='scout'&&b.how.t!=='own'){html=bkHTML(n,0,[]);leaves(n,acc,[])}BEST=keep;STOP=null;return{b,html,acc}}
window.HG={BY,esc,norm,ico,chip,earliest,eLabel,detail,routeAt,BESTS:()=>BESTS};// skillevo.js から使う
})();

