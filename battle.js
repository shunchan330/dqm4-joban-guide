// 🎍 年末バトルタブ。仲間内の大会(トーナメント/総当たり)・ルーレット抽選・縛りルール・パーティのルールチェック。
// 状態は localStorage 'dqm4battle'。共有リンク(?b=...)で同じ表を他の人のスマホでも開ける。
// 2026-12-23: 「部屋」機能=Firebase Realtime Database(dqm4-f6727・REST+EventSource)で同じ部屋の全員の画面に即反映(?r=部屋コード)。
(function(){
const box=document.getElementById('battleout');if(!box||typeof HG_M==='undefined')return;
const KEY='dqm4battle';
const RANKS=['G','F','E','D','C','B','A','S','X'];
const BY={};HG_M.forEach(m=>BY[m.n]=m);
const SKN={};HG_SK.forEach(s=>SKN[s.n]=s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=m=>(window.HG&&m)?HG.ico(m):'';
const COLORS=['#e8453c','#2d8cf0','#f5a623','#7d4cdb','#19be6b','#ff6fb5','#00b8c4','#a0522d'];
const SUGGEST=['マダンテ','次元の嵐','トリックボール','ジゴスパーク','メガザル','いてつくはどう','ザオリーマ','居合一閃'];

function blank(){return{title:'年末バトル 2026',date:'2026-12-30',fmt:'tour',rank:'A',slots:4,stand:4,banSkPer:1,banMonPer:2,picks:{},
 players:['しゅんすけ','プレイヤー2','プレイヤー3','プレイヤー4','プレイヤー5','プレイヤー6'],
 banSk:[],banMon:[],memo:'プライベートマッチ/ラウンド数・入れ替え回数は当日決める',
 party:{},hide:false,seed:[],res:{},rr:{},rrOrder:[]}}
let S;try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=blank()}
function save(){localStorage.setItem(KEY,JSON.stringify(S));push(false)}

// ---------- みんなで同時編集(部屋) ----------
// データ: /battle/<部屋コード>/s/<項目> = JSON文字列(パーティは party/<人番号>)。変わった項目だけPATCHで送り、EventSourceで受け取る。
// hide(伏せる)は各自の画面の設定なので送らない。
const DB='https://dqm4-f6727-default-rtdb.asia-southeast1.firebasedatabase.app';
const RKEY='dqm4battle_room',SOLO='dqm4battle_solo';
const SYNC=['title','date','fmt','rank','slots','stand','banSkPer','banMonPer','players','banSk','banMon','memo','seed','res','rr','rrOrder'];
const PER=['party','picks']; // 人ごとに分けて送る項目
const CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>CH[b%CH.length]).join('');
const normCode=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
let room=normCode(localStorage.getItem(RKEY)),es=null,last={},net='',mode='',pend=false;
function snap(){const o={};SYNC.forEach(k=>o[k]=JSON.stringify(S[k]));PER.forEach(g=>Object.keys(S[g]||{}).forEach(i=>o[g+'/'+i]=JSON.stringify(S[g][i])));return o}
// 送信は1本ずつ(順番が入れ替わって古い値が勝つのを防ぐ)。送った値は自分の変更が戻ってくるまで pendK に覚え、途中で届く古い値は無視する。
let sending=false,dirty=false,pendK={};
function localStr(k){const x=k.split('/');return JSON.stringify(x.length>1?(S[x[0]]||{})[x[1]]:S[k])}
function pending(k,data){
 if(k in last){const l=localStr(k);if(l!==last[k]&&l!==data)return true} // まだ送っていない自分の変更がある項目は上書きしない
 const q=pendK[k];if(!q)return false;if(data===q.v||Date.now()-q.t>5000){delete pendK[k];return false}return true}
function push(all){if(!room||mode==='join')return;if(sending){dirty=true;return}const s=snap(),d={};
 Object.keys(s).forEach(k=>{if(all||s[k]!==last[k])d[k]=s[k]});
 Object.keys(last).forEach(k=>{if(!(k in s))d[k]=null});
 if(!Object.keys(d).length)return;
 Object.keys(d).forEach(k=>{if(d[k]===null)delete last[k];else last[k]=d[k]});
 const now=Date.now();Object.keys(d).forEach(k=>pendK[k]={v:d[k],t:now});
 setNet('send');sending=true;
 fetch(DB+'/battle/'+room+'/s.json',{method:'PATCH',body:JSON.stringify(d)}).then(r=>{if(!r.ok)throw 0;setNet('ok')}).catch(()=>{last={};pendK={};setNet('err')})
  .finally(()=>{sending=false;if(dirty){dirty=false;push(false)}})}
const PJ=v=>{try{return JSON.parse(v)}catch(e){return undefined}};
function applyAt(seg,data){
 if(!seg.length){PER.forEach(g=>{const keep={};Object.keys(S[g]||{}).forEach(i=>{if(pendK[g+'/'+i])keep[i]=S[g][i]});S[g]=keep});last={};if(data)Object.keys(data).forEach(k=>applyAt([k],data[k]));return}
 const k=seg[0];
 if(PER.includes(k)){S[k]=S[k]||{};
  if(seg.length===1){const keep={};Object.keys(S[k]).forEach(i=>{if(pendK[k+'/'+i])keep[i]=S[k][i]});S[k]=keep;Object.keys(last).forEach(x=>{if(x.startsWith(k+'/'))delete last[x]});if(data)Object.keys(data).forEach(i=>applyAt([k,i],data[i]));return}
  const i=seg[1];if(pending(k+'/'+i,data))return;if(data==null){delete S[k][i];delete last[k+'/'+i]}else{const v=PJ(data);if(v!==undefined){S[k][i]=v;last[k+'/'+i]=data}}return}
 if(!SYNC.includes(k))return;
 if(pending(k,data))return;
 if(data==null){S[k]=blank()[k];delete last[k]}else{const v=PJ(data);if(v!==undefined){S[k]=v;last[k]=data}}}
function setNet(v){net=v;const el=document.getElementById('bt-net');if(el)el.innerHTML=netLabel()}
function netLabel(){return {ok:'<span class="bt-ok">🟢 つながっています</span>',send:'<span class="bt-wa">⏫ 送信中…</span>',wait:'<span class="bt-wa">⏳ 接続中…</span>',err:'<span class="bt-ng">🔴 つながっていません(電波を確認・自動で再接続します)</span>'}[net]||''}
function focusIn(){const a=document.activeElement;return a&&box.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)}
function later(){if(spinning||focusIn()){pend=true;return}pend=false;render()}
function connect(){if(es){es.close();es=null}last={};if(!room){setNet('');return}
 setNet('wait');
 es=new EventSource(DB+'/battle/'+room+'/s.json');
 const on=(ev,patch)=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}if(!m||typeof m.path!=='string')return;
  const seg=m.path.split('/').filter(Boolean);
  if(!seg.length&&!patch&&m.data==null){ // 部屋が空
   if(mode==='join'){alert('部屋コード「'+room+'」の部屋が見つかりません。コードを確認してください');leaveRoom();return}
   mode='';push(true);render();return}
  if(patch)Object.keys(m.data||{}).forEach(k=>applyAt(seg.concat(k.split('/').filter(Boolean)),m.data[k]));else applyAt(seg,m.data);
  if(mode==='join'){mode='';}
  localStorage.setItem(KEY,JSON.stringify(S));setNet('ok');later()};
 es.addEventListener('put',e=>on(e,false));es.addEventListener('patch',e=>on(e,true));
 es.addEventListener('cancel',()=>setNet('err'));es.onerror=()=>setNet('err');es.onopen=()=>{if(net!=='ok')setNet('ok')}}
function enterRoom(code,how){code=normCode(code);if(code.length<6){alert('部屋コードは8文字です');return}
 if(!room&&!localStorage.getItem(SOLO))localStorage.setItem(SOLO,JSON.stringify(S)); // 1人用の表を退避(部屋から出たら戻す)
 room=code;mode=how;localStorage.setItem(RKEY,room);connect();render()}
function leaveRoom(){if(es){es.close();es=null}room='';mode='';last={};localStorage.removeItem(RKEY);
 try{const b=localStorage.getItem(SOLO);if(b){S=Object.assign(blank(),JSON.parse(b));localStorage.removeItem(SOLO);localStorage.setItem(KEY,JSON.stringify(S))}}catch(e){}
 setNet('');render()}
const inviteURL=()=>location.origin+location.pathname+'?r='+room+'#battle';
box.addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!focusIn())later()},0));

// ---------- 共有リンク ----------
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
(function(){const q=new URLSearchParams(location.search).get('b');if(!q)return;
 try{const d=JSON.parse(b64d(q));if(confirm('共有された「'+(d.title||'年末バトル')+'」の表を読み込みますか?\n(この端末の年末バトルの内容は上書きされます)')){S=Object.assign(blank(),d);save()}}catch(e){alert('共有リンクが読み込めませんでした')}
 history.replaceState(null,'',location.pathname+'#battle');if(location.hash!=='#battle')location.hash='#battle';})();
let joinFromURL=normCode(new URLSearchParams(location.search).get('r'));
if(joinFromURL){history.replaceState(null,'',location.pathname+'#battle');if(location.hash!=='#battle')location.hash='#battle'}

// ---------- ルールチェック ----------
function techOf(skName){const s=SKN[skName];return s?s.t.map(t=>t[0]):[]}
function pickOf(i){const o=(S.picks||(S.picks={}))[i]||(S.picks[i]={sk:[],mon:[]});o.sk=o.sk||[];o.mon=o.mon||[];return o}
function allBanSk(){const a=S.banSk.slice();S.players.forEach((_,i)=>pickOf(i).sk.slice(0,S.banSkPer).forEach(v=>{if(v&&!a.includes(v))a.push(v)}));return a}
function allBanMon(){const a=S.banMon.slice();S.players.forEach((_,i)=>pickOf(i).mon.slice(0,S.banMonPer).forEach(v=>{if(v&&!a.includes(v))a.push(v)}));return a}
function hitBan(word){return allBanSk().find(b=>b&&String(word).includes(b))}
function checkMon(e){ // e={n,size,sk:[...]}
 const out=[];const m=BY[e.n];
 if(!e.n)return out;
 if(!m){out.push(['warn','図鑑に無い名前(表記を確認)']);return out}
 if(RANKS.indexOf(m.r)>RANKS.indexOf(S.rank))out.push(['ng',m.r+'ランク(上限 '+S.rank+')']);
 if(allBanMon().includes(m.n))out.push(['ng','BANされたモンスター']);
 (e.sk||[]).forEach(k=>{if(!k)return;const b1=hitBan(k);if(b1){out.push(['ng','スキル「'+k+'」が禁止']);return}
  const bt=techOf(k).find(t=>hitBan(t));if(bt)out.push(['ng','スキル「'+k+'」で禁止の「'+bt+'」を覚える']);
  if(!SKN[k])out.push(['warn','スキル「'+k+'」は一覧に無い名前'])});
 const traits=(m.ab||[]).concat(e.size==='L'?(m.abl||[]):[]);
 traits.forEach(t=>{const b=hitBan(t);if(b)out.push(['ng','特性「'+t+'」が禁止に当たる'])});
 if(!(e.sk||[]).some(Boolean)){const own=(m.sk||[]).map(i=>HG_SK[i]&&HG_SK[i].n).filter(Boolean);
  const bad=own.filter(k=>techOf(k).some(t=>hitBan(t)));if(bad.length)out.push(['warn','初期スキル「'+bad.join('・')+'」に禁止技あり→外していればOK'])}
 return out}
function partyOf(i){return S.party[i]||(S.party[i]=[])}
function slotsUsed(p,st){return p.reduce((a,e)=>a+(e.n&&(!!e.st)===!!st?(e.size==='L'?2:1):0),0)}
function partyStatus(i){const p=partyOf(i);const used=slotsUsed(p,false),sb=slotsUsed(p,true);let ng=0,warn=0;
 p.forEach(e=>checkMon(e).forEach(c=>c[0]==='ng'?ng++:warn++));if(used>S.slots)ng++;if(sb>S.stand)ng++;
 return{used,sb,ng,warn,empty:used+sb===0}}

// ---------- トーナメント ----------
function seedOrder(n){let a=[1];while(a.length<n){const m=a.length*2+1;a=a.flatMap(x=>[x,m-x])}return a}
function bracketSize(){let s=2;while(s<S.players.length)s*=2;return s}
function rounds(){ // 戻り値: rounds[r][k]={a,b,w} (a,b=選手index or null(不戦) or undefined(未定))
 const size=bracketSize(),ord=seedOrder(size),R=[];
 let cur=[];for(let k=0;k<size/2;k++){const sa=ord[2*k],sb=ord[2*k+1];
  const pa=S.seed[sa-1],pb=S.seed[sb-1];
  cur.push({a:sa>S.players.length?null:pa,b:sb>S.players.length?null:pb})}
 let r=0;while(true){cur.forEach((m,k)=>{const id=r+'-'+k;
   if(m.a===null&&m.b!==undefined)m.w=m.b;else if(m.b===null&&m.a!==undefined)m.w=m.a;
   else if(m.a!=null&&m.b!=null&&S.res[id]!=null&&(S.res[id]===m.a||S.res[id]===m.b))m.w=S.res[id];
   m.id=id;m.bye=(m.a===null||m.b===null)});
  R.push(cur);if(cur.length===1)break;
  const nx=[];for(let k=0;k<cur.length;k+=2)nx.push({a:cur[k].w,b:cur[k+1].w});cur=nx;r++}
 return R}
const RNAME=(r,n)=>r===n-1?'決勝':r===n-2?'準決勝':(r+1)+'回戦';

// ---------- 総当たり ----------
function rrPairs(){const n=S.players.length,a=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)a.push(i+'-'+j);return a}
function standings(){const n=S.players.length;const t=S.players.map((p,i)=>({i,w:0,l:0}));
 Object.entries(S.rr).forEach(([k,w])=>{const[a,b]=k.split('-').map(Number);if(w==null||a>=n||b>=n)return;t[w].w++;t[w===a?b:a].l++});
 return t.sort((x,y)=>y.w-x.w||x.l-y.l)}

// ---------- 描画 ----------
const css=`
#battleout .bt-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}
#battleout input,#battleout select,#battleout textarea{background:#1a1f45;color:#fff;border:1px solid #4a5290;border-radius:8px;padding:6px 8px;font-size:15px;font-family:inherit}
#battleout textarea{width:100%;min-height:52px}
#battleout button{background:#1f2658;color:#fff;border:1px solid #6a74c0;border-radius:18px;padding:6px 14px;font-size:14px;cursor:pointer;font-family:inherit}
#battleout button.pri{background:var(--gold);color:#000;border-color:var(--gold);font-weight:bold}
#battleout button.dng{border-color:#ff7a6b;color:#ff9a8f}
.bt-tag{display:inline-flex;align-items:center;gap:4px;background:#5a1d2a;border:1px solid #ff7a6b;border-radius:14px;padding:2px 10px;font-size:13.5px}
.bt-tag b{cursor:pointer;color:#ffb3aa}
.bt-sug{display:inline-block;border:1px dashed #6a74c0;border-radius:14px;padding:1px 9px;font-size:12.5px;color:var(--mute);cursor:pointer;margin:2px}
.bt-rule{font-size:17px;line-height:1.9;background:#141a3c;border-radius:10px;padding:10px 14px;border-left:5px solid var(--gold)}
.bt-wheelwrap{position:relative;width:min(340px,86vw);margin:8px auto}
.bt-wheelwrap canvas{width:100%;display:block}
.bt-ptr{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid var(--gold);filter:drop-shadow(0 2px 2px #000)}
.bt-hit{text-align:center;font-size:24px;font-weight:bold;color:var(--gold);min-height:36px}
.bt-br{display:flex;gap:14px;overflow-x:auto;padding:6px 2px 10px}
.bt-col{display:flex;flex-direction:column;justify-content:space-around;gap:10px;min-width:150px;flex:0 0 auto}
.bt-col h4{margin:0;text-align:center;color:var(--blue);font-size:14px}
.bt-m{background:#141a3c;border:2px solid #4a5290;border-radius:10px;overflow:hidden}
.bt-p{padding:6px 10px;font-size:15px;white-space:nowrap;cursor:pointer;display:flex;justify-content:space-between;gap:6px;border-bottom:1px solid #2a3166}
.bt-p:last-child{border-bottom:0}
.bt-p.bw{background:var(--gold);color:#000;font-weight:bold}
.bt-p.bl{opacity:.45;text-decoration:line-through}
.bt-p.tbd{color:var(--mute);cursor:default}
.bt-champ{text-align:center;font-size:26px;font-weight:bold;color:var(--gold);margin:10px 0;animation:btg 1.2s ease-in-out infinite alternate}
@keyframes btg{from{text-shadow:0 0 4px #ffd84a}to{text-shadow:0 0 18px #ffd84a}}
.bt-tbl td,.bt-tbl th{text-align:center;padding:4px}
.bt-tbl td.c{cursor:pointer}
.bt-card{background:#141a3c;border:2px solid #4a5290;border-radius:10px;padding:8px 10px;margin:8px 0}
.bt-card.ok{border-color:#7de39a}.bt-card.bad{border-color:#ff7a6b}
.bt-mon{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:5px 0;padding:5px 0;border-top:1px dashed #2a3166}
.bt-mon input.n{width:150px}.bt-mon input.k{width:118px}
.bt-ng{color:#ff9a8f;font-size:13px}.bt-wa{color:#ffd84a;font-size:13px}.bt-ok{color:#7de39a;font-size:13px}
.bt-big .bt-rule{font-size:22px}.bt-big .bt-p{font-size:20px;padding:9px 12px}.bt-big .bt-col{min-width:200px}
body.bt-full nav,body.bt-full header{display:none}body.bt-full .wrap{max-width:1400px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function dl(){if(document.getElementById('bt-dlm'))return '';
 const tech=new Set();HG_SK.forEach(s=>{tech.add(s.n);s.t.forEach(t=>tech.add(t[0]))});
 return `<datalist id="bt-dlm">${HG_M.map(m=>`<option value="${esc(m.n)}">`).join('')}</datalist>
 <datalist id="bt-dls">${HG_SK.map(s=>`<option value="${esc(s.n)}">`).join('')}</datalist>
 <datalist id="bt-dlt">${[...tech].map(t=>`<option value="${esc(t)}">`).join('')}</datalist>`}
const DL=dl();

function ruleText(){
 return `🏆 ${S.title}(${S.date.replace(/^\d+-0?(\d+)-0?(\d+)$/,'$1/$2')})\n・形式: ${S.fmt==='tour'?'トーナメント':'総当たり'}(${S.players.length}人)\n・ランク: ${S.rank}ランク以下(${RANKS.slice(RANKS.indexOf(S.rank)+1).join('・')||'なし'}は使用禁止)\n・スキルBAN: 1人${S.banSkPer}種類(全員に適用)\n・モンスターBAN: 1人${S.banMonPer}体(全員に適用)${S.banSk.length?'\n・共通の禁止スキル/技: '+S.banSk.join('・'):''}${S.banMon.length?'\n・共通の禁止モンスター: '+S.banMon.join('・'):''}\n・パーティ: メイン${S.slots}枠+スタンバイ${S.stand}枠(Lサイズは2枠)・当日までに登録${S.memo?'\n・'+S.memo:''}${banList()}`}
function banList(){const rows=S.players.map((p,i)=>{const o=pickOf(i);const sk=o.sk.slice(0,S.banSkPer).filter(Boolean),mn=o.mon.slice(0,S.banMonPer).filter(Boolean);
 return (sk.length||mn.length)?'・'+p+': '+[sk.length?'スキル '+sk.join('・'):'',mn.length?'モンスター '+mn.join('・'):''].filter(Boolean).join(' / '):''}).filter(Boolean);
 return rows.length?'\n\n【BAN一覧】\n'+rows.join('\n'):''}

function render(){
 const big=document.body.classList.contains('bt-full');
 let h=DL+`<div class="${big?'bt-big':''}">`;
 // ルール表示(画面共有用)
 h+=`<div class="win"><h2>📜 ${esc(S.title)} のルール</h2><div class="bt-rule">${esc(ruleText()).replace(/\n/g,'<br>')}</div>
 <div class="bt-row"><button class="pri" data-a="full">${big?'↩ 大画面をやめる':'📺 大画面モード(画面共有用)'}</button><button data-a="share">🔗 共有リンクをコピー</button><button data-a="line">📱 LINE用の文をコピー</button></div>
 <div style="font-size:12.5px;color:var(--mute)">画面共有はLINEのビデオ通話→「画面シェア」で、このページを大画面モードにして見せるのがおすすめ。みんなで入力するなら上の「部屋」を使ってください(共有リンクはその時点の表のコピーで、あとの変更は反映されません)。</div></div>`;
 // 部屋(同時編集)
 h+=`<div class="win"><h2>🔴 みんなで同時に編集</h2>`+(room?
 `<div class="bt-row">部屋コード <b style="font-size:24px;letter-spacing:3px;color:var(--gold)">${esc(room)}</b> <span id="bt-net">${netLabel()}</span></div>
 <div class="bt-row"><button class="pri" data-a="rinv">🔗 招待リンクをコピー</button><button class="dng" data-a="rleave">部屋から出る</button></div>
 <div style="font-size:12.5px;color:var(--mute)">同じ部屋の人が設定・抽選・勝者・使用キャラを入れると、全員の画面に数秒で反映されます(だれが入力してもOK)。「伏せる」と大画面モードは自分の画面だけ。</div>`:
 `<div class="bt-row"><button class="pri" data-a="rnew">＋ 部屋を作る(今の表で始める)</button></div>
 <div class="bt-row">招待された人: コード <input id="bt-room" style="width:150px;text-transform:uppercase" placeholder="8文字"><button data-a="rjoin">部屋に入る</button></div>
 <div style="font-size:12.5px;color:var(--mute)">幹事が部屋を作る→「招待リンク」をLINEに貼る→みんながリンクを開くだけで、同じ表を全員で編集できます。</div>`)+`</div>`;
 // 設定
 h+=`<div class="win"><h2>⚙️ 大会の設定</h2>
 <div class="bt-row">大会名 <input id="bt-title" value="${esc(S.title)}" style="width:180px"> 日付 <input id="bt-date" type="date" value="${esc(S.date)}"></div>
 <div class="bt-row">形式 <select id="bt-fmt"><option value="tour"${S.fmt==='tour'?' selected':''}>トーナメント</option><option value="rr"${S.fmt==='rr'?' selected':''}>総当たり(リーグ戦)</option></select>
  ランク上限 <select id="bt-rank">${RANKS.map(r=>`<option${r===S.rank?' selected':''}>${r}</option>`).join('')}</select>
  メイン枠 <select id="bt-slots">${[3,4,5,6].map(n=>`<option${n===S.slots?' selected':''}>${n}</option>`).join('')}</select>
  スタンバイ枠 <select id="bt-stand">${[0,1,2,3,4].map(n=>`<option${n===S.stand?' selected':''}>${n}</option>`).join('')}</select></div>
 <div class="bt-row">BANの数(1人あたり) スキル <select id="bt-bsp">${[0,1,2,3].map(n=>`<option${n===S.banSkPer?' selected':''}>${n}</option>`).join('')}</select>
  モンスター <select id="bt-bmp">${[0,1,2,3,4].map(n=>`<option${n===S.banMonPer?' selected':''}>${n}</option>`).join('')}</select></div>
 <h3>👥 参加者(${S.players.length}人)</h3>
 <div class="bt-row">${S.players.map((p,i)=>`<span><input class="bt-pl" data-i="${i}" value="${esc(p)}" style="width:118px;border-left:5px solid ${COLORS[i%8]}">${S.players.length>2?`<button class="dng" data-a="delp" data-i="${i}" title="外す">×</button>`:''}</span>`).join('')}
  ${S.players.length<8?'<button data-a="addp">+ 追加</button>':''}</div>
 <h3>🚫 全員共通の禁止スキル・技・特性(名前の一部でOK・なくてもOK)</h3>
 <div class="bt-row">${S.banSk.map((b,i)=>`<span class="bt-tag">${esc(b)} <b data-a="delsk" data-i="${i}">×</b></span>`).join('')}
  <input id="bt-sk" list="bt-dlt" placeholder="例: マダンテ" style="width:150px"><button data-a="addsk">追加</button></div>
 <div>候補: ${SUGGEST.filter(s=>!S.banSk.includes(s)).map(s=>`<span class="bt-sug" data-a="sugsk" data-v="${esc(s)}">+ ${esc(s)}</span>`).join('')}</div>
 <h3>⛔ 全員共通の禁止モンスター(なくてもOK)</h3>
 <div class="bt-row">${S.banMon.map((b,i)=>`<span class="bt-tag">${ico(BY[b])}${esc(b)} <b data-a="delmon" data-i="${i}">×</b></span>`).join('')||'<span style="color:var(--mute)">なし</span>'}
  <input id="bt-mon" list="bt-dlm" placeholder="モンスター名" style="width:160px"><button data-a="addmon">追加</button></div>
 <h3>📝 その他のルール・メモ</h3><textarea id="bt-memo">${esc(S.memo)}</textarea>
 </div>`;
 // 各自のBAN
 if(S.banSkPer||S.banMonPer){
 h+=`<div class="win"><h2>🗳 各自のBAN(スキル${S.banSkPer}種類・モンスター${S.banMonPer}体/人)</h2>
 <div style="font-size:12.5px;color:var(--mute)">それぞれが選んだBANは<b>全員</b>に適用されます(自分のパーティも含む)。スキルは名前の一部でOK、そのスキルで覚える技も禁止になります。</div>`;
 S.players.forEach((p,i)=>{const o=pickOf(i);
  h+=`<div class="bt-mon" style="border-top:1px dashed #2a3166"><b style="color:${COLORS[i%8]};min-width:90px">■ ${esc(p)}</b>
  ${Array.from({length:S.banSkPer},(_,k)=>`<input class="k" list="bt-dlt" data-bi="${i}" data-bf="sk${k}" value="${esc(o.sk[k]||'')}" placeholder="スキル${S.banSkPer>1?k+1:''}">`).join('')}
  ${Array.from({length:S.banMonPer},(_,k)=>{const v=o.mon[k]||'';return `${v&&BY[v]?ico(BY[v]):''}<input class="n" list="bt-dlm" data-bi="${i}" data-bf="mon${k}" value="${esc(v)}" placeholder="モンスター${k+1}">${v&&!BY[v]?'<span class="bt-wa">⚠ 図鑑に無い名前</span>':''}`}).join('')}</div>`});
 h+=`</div>`}
 // パーティ
 h+=`<div class="win"><h2>🐉 当日の使用キャラ(メイン・スタンバイ/ルールチェック)</h2>
 <div class="bt-row"><label><input type="checkbox" id="bt-hide"${S.hide?' checked':''}> 🙈 中身を伏せる(画面共有で他の人に見せない・OK/NGだけ表示)</label></div>
 <div style="font-size:12.5px;color:var(--mute)">当日までにメイン${S.slots}枠とスタンバイ${S.stand}枠を登録してください。名前を入れるとランク・BAN・スキルで覚える技・特性(LはL特性も)を自動チェック。スキルは3枠まで入力(空欄なら初期スキルを見て注意だけ出します)。</div>`;
 S.players.forEach((p,i)=>{const ps=partyStatus(i);const pa=partyOf(i);
  const cls=ps.empty?'':ps.ng?'bad':'ok';
  h+=`<div class="bt-card ${cls}"><b style="color:${COLORS[i%8]}">■</b> <b>${esc(p)}</b> <span style="font-size:13px">メイン${ps.used}/${S.slots}・スタンバイ${ps.sb}/${S.stand} ${ps.empty?'<span class="bt-wa">未登録</span>':ps.ng?`<span class="bt-ng">❌ NG ${ps.ng}件</span>`:'<span class="bt-ok">✅ ルールOK</span>'}${ps.warn&&!ps.empty?` <span class="bt-wa">⚠ ${ps.warn}</span>`:''}</span>`;
  if(S.hide){h+=`<div style="color:var(--mute);font-size:13px">🙈 伏せています(${pa.filter(e=>e.n).length}体)</div></div>`;return}
  [false,true].forEach(st=>{if(st&&!S.stand&&!pa.some(e=>e.st))return;
  h+=`<div style="margin-top:6px;font-weight:bold;color:${st?'#9fb4ff':'var(--gold)'}">${st?'💤 スタンバイ':'⚔️ メイン'}</div>`;
  pa.forEach((e,j)=>{if(!!e.st!==st)return;const cs=checkMon(e);const m=BY[e.n];
   h+=`<div class="bt-mon">${ico(m)}<input class="n" list="bt-dlm" data-i="${i}" data-j="${j}" data-f="n" value="${esc(e.n)}" placeholder="モンスター">
   ${m?`<span style="font-size:12.5px;color:var(--mute)">${m.r}・${esc(m.f)}</span>`:''}
   <select data-i="${i}" data-j="${j}" data-f="size"><option${e.size!=='L'?' selected':''}>S</option><option${e.size==='L'?' selected':''}>L</option></select>
   ${[0,1,2].map(k=>`<input class="k" list="bt-dls" data-i="${i}" data-j="${j}" data-f="sk${k}" value="${esc((e.sk||[])[k]||'')}" placeholder="スキル${k+1}">`).join('')}
   <button class="dng" data-a="delm" data-i="${i}" data-j="${j}">×</button>
   <button data-a="swap" data-i="${i}" data-j="${j}" title="メイン⇔スタンバイ">${st?'⬆ メインへ':'⬇ スタンバイへ'}</button>
   <div style="width:100%">${cs.map(c=>`<span class="${c[0]==='ng'?'bt-ng':'bt-wa'}">${c[0]==='ng'?'❌':'⚠'} ${esc(c[1])}</span>`).join(' ')||(e.n?'<span class="bt-ok">✅ OK</span>':'')}</div></div>`});
  const u=slotsUsed(pa,st),mx=st?S.stand:S.slots;if(u>mx)h+=`<div class="bt-ng">❌ 枠オーバー(${u}/${mx})</div>`;
  h+=`<button data-a="addm" data-i="${i}" data-st="${st?1:0}">+ ${st?'スタンバイ':'メイン'}に追加</button>`});
  h+=`</div>`});
 h+=`</div>`;
 // 抽選+表
 if(S.fmt==='tour')h+=tourHTML();else h+=rrHTML();
 h+=`<div class="bt-row" style="justify-content:flex-end"><button class="dng" data-a="reset">🗑 抽選と結果をリセット</button><button class="dng" data-a="resetall">全部初期化</button></div></div>`;
 box.innerHTML=h;
 if(document.getElementById('bt-wheel'))drawWheel(wheelAngle);
}

function pname(i){return i==null?'':S.players[i]}
function pchip(i){return i==null?'':`<span><b style="color:${COLORS[i%8]}">■</b> ${esc(S.players[i])}</span>`}

function tourHTML(){
 const left=S.players.map((_,i)=>i).filter(i=>!S.seed.includes(i));
 let h=`<div class="win"><h2>🎰 ルーレットで組み合わせ抽選</h2>`;
 if(left.length){h+=`<div style="text-align:center;font-size:14px">${S.seed.length+1}番目の枠に入る人を決めます(残り${left.length}人)</div>
  <div class="bt-wheelwrap"><div class="bt-ptr"></div><canvas id="bt-wheel" width="680" height="680"></canvas></div>
  <div class="bt-hit" id="bt-hit"></div>
  <div class="bt-row" style="justify-content:center"><button class="pri" data-a="spin">🎰 ルーレットを回す</button><button data-a="spinall">⚡ 残りを一気に決める</button></div>`}
 else h+=`<div class="bt-hit">抽選完了!🎉</div>`;
 h+=`</div>`;
 const R=rounds();const n=R.length;
 h+=`<div class="win"><h2>🏆 トーナメント表</h2><div style="font-size:12.5px;color:var(--mute)">勝った人の名前をタップで勝ち上がり(もう一度タップで取り消し)。${bracketSize()>S.players.length?'人数が足りない枠はシード(不戦勝)。':''}</div><div class="bt-br">`;
 R.forEach((rd,r)=>{h+=`<div class="bt-col"><h4>${RNAME(r,n)}</h4>`;
  rd.forEach(m=>{if(r===0&&m.bye&&m.a===null&&m.b===null)return;
   h+=`<div class="bt-m">${[m.a,m.b].map(p=>{
    if(p===null)return `<div class="bt-p tbd">— シード —</div>`;
    if(p===undefined)return `<div class="bt-p tbd">?</div>`;
    const cls=m.w!=null?(m.w===p?'bw':(m.bye?'':'bl')):'';
    return `<div class="bt-p ${cls}" ${m.bye?'':`data-a="win" data-m="${m.id}" data-p="${p}"`}>${pchip(p)}${m.w===p&&!m.bye?'<span>🏅</span>':''}</div>`}).join('')}</div>`});
  h+=`</div>`});
 h+=`</div>`;
 const champ=R[n-1][0].w;if(champ!=null)h+=`<div class="bt-champ">👑 優勝 ${esc(pname(champ))}!</div>`;
 return h+`</div>`}

function rrHTML(){
 const pairs=rrPairs();const left=pairs.filter(k=>!S.rrOrder.includes(k));
 let h=`<div class="win"><h2>🎰 ルーレットで対戦順を抽選</h2>`;
 if(left.length){h+=`<div style="text-align:center;font-size:14px">第${S.rrOrder.length+1}試合のカード(残り${left.length}試合)</div>
  <div class="bt-wheelwrap"><div class="bt-ptr"></div><canvas id="bt-wheel" width="680" height="680"></canvas></div>
  <div class="bt-hit" id="bt-hit"></div>
  <div class="bt-row" style="justify-content:center"><button class="pri" data-a="spin">🎰 ルーレットを回す</button><button data-a="spinall">⚡ 残りを一気に決める</button></div>`}
 else h+=`<div class="bt-hit">全${pairs.length}試合の順番が決定!</div>`;
 h+=`</div><div class="win"><h2>📋 対戦カードと結果</h2><div style="font-size:12.5px;color:var(--mute)">勝った人の名前をタップ(もう一度で取り消し)</div>`;
 S.rrOrder.forEach((k,x)=>{const[a,b]=k.split('-').map(Number);const w=S.rr[k];
  h+=`<div class="bt-row"><span style="width:52px;color:var(--mute)">第${x+1}試合</span><div class="bt-m" style="display:flex;flex:1">${[a,b].map(p=>`<div class="bt-p ${w!=null?(w===p?'bw':'bl'):''}" style="flex:1;border-bottom:0" data-a="rrwin" data-k="${k}" data-p="${p}">${pchip(p)}</div>`).join('<div style="align-self:center;padding:0 6px;color:var(--mute)">vs</div>')}</div></div>`});
 const t=standings();
 h+=`<h3>🏅 順位表</h3><table class="bt-tbl"><tr><th>順位</th><th>名前</th><th>勝</th><th>負</th></tr>${t.map((r,x)=>`<tr><td>${x+1}</td><td style="text-align:left">${pchip(r.i)}</td><td>${r.w}</td><td>${r.l}</td></tr>`).join('')}</table>
 <div style="font-size:12.5px;color:var(--mute)">勝ち数が同じときは直接対決の勝者が上(必要なら決定戦をルーレットで)。</div>`;
 if(Object.values(S.rr).filter(v=>v!=null).length===pairs.length&&pairs.length)h+=`<div class="bt-champ">👑 優勝 ${esc(pname(t[0].i))}!</div>`;
 return h+`</div>`}

// ---------- ルーレット ----------
let wheelAngle=0,spinning=false;
function wheelItems(){if(S.fmt==='tour')return S.players.map((_,i)=>i).filter(i=>!S.seed.includes(i)).map(i=>({v:i,label:S.players[i],c:COLORS[i%8]}));
 return rrPairs().filter(k=>!S.rrOrder.includes(k)).map((k,x)=>{const[a,b]=k.split('-').map(Number);return{v:k,label:S.players[a]+' vs '+S.players[b],c:COLORS[x%8]}})}
function drawWheel(ang){const cv=document.getElementById('bt-wheel');if(!cv)return;const g=cv.getContext('2d');const it=wheelItems();const W=cv.width,R=W/2-8;
 g.clearRect(0,0,W,W);g.save();g.translate(W/2,W/2);g.rotate(ang);const step=Math.PI*2/it.length;
 it.forEach((o,x)=>{g.beginPath();g.moveTo(0,0);g.arc(0,0,R,x*step,(x+1)*step);g.closePath();g.fillStyle=o.c;g.fill();g.lineWidth=4;g.strokeStyle='#0b0e1f';g.stroke();
  g.save();const mid=x*step+step/2;g.rotate(mid);const flip=Math.cos(mid+ang)<0;if(flip)g.rotate(Math.PI);g.textAlign=flip?'left':'right';g.textBaseline='middle';g.fillStyle='#fff';
  let fs=it.length>10?20:30;g.font=`bold ${fs}px "Hiragino Maru Gothic ProN",sans-serif`;
  while(g.measureText(o.label).width>R-60&&fs>12){fs--;g.font=`bold ${fs}px "Hiragino Maru Gothic ProN",sans-serif`}
  const tx=flip?-(R-22):R-22;g.lineWidth=5;g.strokeStyle='#000a';g.strokeText(o.label,tx,0);g.fillText(o.label,tx,0);g.restore()});
 g.restore();g.beginPath();g.arc(W/2,W/2,34,0,Math.PI*2);g.fillStyle='#ffd84a';g.fill();g.lineWidth=6;g.strokeStyle='#0b0e1f';g.stroke()}
function commit(v){if(S.fmt==='tour')S.seed.push(v);else S.rrOrder.push(v);save()}
function spin(){if(spinning)return;const it=wheelItems();if(!it.length)return;
 if(it.length===1){commit(it[0].v);render();return}
 spinning=true;const pick=Math.floor(Math.random()*it.length);const step=Math.PI*2/it.length;
 // 針は真上(-90°)。pick の扇の中央が真上に来る角度
 const target=-Math.PI/2-(pick*step+step/2)+(Math.random()-.5)*step*.6;
 const base=wheelAngle%(Math.PI*2);let end=target;while(end<base)end+=Math.PI*2;end+=Math.PI*2*(5+Math.floor(Math.random()*2));
 const t0=performance.now(),dur=4200,from=wheelAngle;const hit=document.getElementById('bt-hit');if(hit)hit.textContent='';
 (function f(now){const p=Math.min(1,(now-t0)/dur);const e=1-Math.pow(1-p,4);wheelAngle=from+(end-from)*e;drawWheel(wheelAngle);
  if(p<1)requestAnimationFrame(f);else{spinning=false;const o=it[pick];if(hit)hit.textContent='🎯 '+o.label+'!';
   setTimeout(()=>{commit(o.v);wheelAngle=0;render();const h2=document.getElementById('bt-hit');if(h2)h2.textContent='🎯 '+o.label+(S.fmt==='tour'?' → '+S.seed.length+'番の枠':'')},1300)}})(t0)}
function spinAll(){let it;while((it=wheelItems()).length){commit(it[Math.floor(Math.random()*it.length)].v)}render()}

// ---------- 操作 ----------
function copy(t,msg){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>alert(msg)).catch(()=>prompt('コピーしてください',t))}
function lineText(){let t=ruleText()+'\n'+(room?'\n📱 みんなの表(ここから入力できます)\n'+inviteURL()+'\n':'');
 if(S.fmt==='tour'){const R=rounds();t+='\n【組み合わせ】\n';R.forEach((rd,r)=>{const ms=rd.filter(m=>!(m.a===null&&m.b===null));if(!ms.length)return;t+=RNAME(r,R.length)+'\n';
  ms.forEach(m=>{const f=p=>p===null?'シード':p===undefined?'?':S.players[p]+(m.w===p&&!m.bye?'○':'');t+='・'+f(m.a)+' vs '+f(m.b)+'\n'})});
  const c=R[R.length-1][0].w;if(c!=null)t+='\n👑 優勝 '+S.players[c]+'\n'}
 else{t+='\n【対戦順】\n';S.rrOrder.forEach((k,x)=>{const[a,b]=k.split('-').map(Number);const w=S.rr[k];t+=`第${x+1}試合 ${S.players[a]}${w===a?'○':''} vs ${S.players[b]}${w===b?'○':''}\n`});
  t+='\n【順位】\n'+standings().map((r,x)=>`${x+1}位 ${S.players[r.i]} ${r.w}勝${r.l}敗`).join('\n')+'\n'}
 return t}
function setupChanged(){S.seed=[];S.res={};S.rr={};S.rrOrder=[]}
box.addEventListener('click',ev=>{const el=ev.target.closest('[data-a]');if(!el)return;const a=el.dataset.a,i=+el.dataset.i,j=+el.dataset.j;
 if(a==='full'){document.body.classList.toggle('bt-full');if(document.body.classList.contains('bt-full')&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen();render();return}
 if(a==='share'){const u=location.origin+location.pathname+'?b='+b64e(JSON.stringify(S))+'#battle';copy(u,'共有リンクをコピーしました。LINEに貼ってください');return}
 if(a==='line'){copy(lineText(),'LINE用の文をコピーしました');return}
 if(a==='rnew'){if(confirm('今の表で新しい部屋を作りますか?'))enterRoom(newCode(),'create');return}
 if(a==='rjoin'){enterRoom(document.getElementById('bt-room').value,'join');return}
 if(a==='rinv'){copy(inviteURL(),'招待リンクをコピーしました。LINEに貼ってください\n(部屋コード '+room+')');return}
 if(a==='rleave'){if(confirm('部屋から出ますか?(部屋の表は残ります。この端末は部屋に入る前の表に戻ります)'))leaveRoom();return}
 if(a==='spin'){spin();return}
 if(a==='spinall'){if(confirm('残りを一気に抽選しますか?'))spinAll();return}
 if(a==='addp'){S.players.push('プレイヤー'+(S.players.length+1));setupChanged()}
 if(a==='delp'){if(!confirm(S.players[i]+' を外しますか?(抽選と結果はリセット)'))return;S.players.splice(i,1);PER.forEach(g=>{const np={};Object.keys(S[g]||{}).forEach(k=>{k=+k;if(k<i)np[k]=S[g][k];else if(k>i)np[k-1]=S[g][k]});S[g]=np});setupChanged()}
 if(a==='addsk'||a==='sugsk'){const v=(a==='sugsk'?el.dataset.v:document.getElementById('bt-sk').value).trim();if(v&&!S.banSk.includes(v))S.banSk.push(v)}
 if(a==='delsk')S.banSk.splice(i,1);
 if(a==='addmon'){const v=document.getElementById('bt-mon').value.trim();if(v&&!S.banMon.includes(v))S.banMon.push(v)}
 if(a==='delmon')S.banMon.splice(i,1);
 if(a==='addm')partyOf(i).push({n:'',size:'S',sk:['','',''],st:el.dataset.st==='1'});
 if(a==='swap'){const e=partyOf(i)[j];e.st=!e.st}
 if(a==='delm')partyOf(i).splice(j,1);
 if(a==='win'){const id=el.dataset.m,p=+el.dataset.p;S.res[id]=S.res[id]===p?null:p;
  // 後ろの回の結果で、もう出られない人が勝者になっているものを消す
  Object.keys(S.res).forEach(k=>{if(+k.split('-')[0]>+id.split('-')[0])delete S.res[k]})}
 if(a==='rrwin'){const k=el.dataset.k,p=+el.dataset.p;S.rr[k]=S.rr[k]===p?null:p}
 if(a==='reset'){if(!confirm('抽選と結果をリセットしますか?'))return;setupChanged()}
 if(a==='resetall'){if(!confirm('参加者・ルール・パーティも含めて全部初期化しますか?'))return;S=blank()}
 save();render()});
box.addEventListener('change',ev=>{const el=ev.target;
 if(el.id==='bt-title')S.title=el.value;else if(el.id==='bt-date')S.date=el.value;
 else if(el.id==='bt-fmt'){S.fmt=el.value}else if(el.id==='bt-rank')S.rank=el.value;else if(el.id==='bt-slots')S.slots=+el.value;
 else if(el.id==='bt-stand')S.stand=+el.value;else if(el.id==='bt-bsp')S.banSkPer=+el.value;else if(el.id==='bt-bmp')S.banMonPer=+el.value;
 else if(el.dataset.bf){const o=pickOf(+el.dataset.bi);const f=el.dataset.bf;const k=+f.replace(/\D/g,'');(f.startsWith('sk')?o.sk:o.mon)[k]=el.value.trim()}
 else if(el.id==='bt-memo')S.memo=el.value;else if(el.id==='bt-hide')S.hide=el.checked;
 else if(el.classList.contains('bt-pl'))S.players[+el.dataset.i]=el.value.trim()||('プレイヤー'+(+el.dataset.i+1));
 else if(el.dataset.f){const e=partyOf(+el.dataset.i)[+el.dataset.j];const f=el.dataset.f;if(f==='n')e.n=el.value.trim();else if(f==='size')e.size=el.value;else{e.sk=e.sk||['','',''];e.sk[+f.slice(2)]=el.value.trim()}}
 else return;
 save();render()});
if(joinFromURL&&joinFromURL!==room){if(room){if(es)es.close();room=''}enterRoom(joinFromURL,'join')}else{connect();render()}
})();
