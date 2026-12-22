// DQM4 🏆クリア後タブ(クリア後にやること・Xランク一覧・Xランク配合表)
// 配合・特性のデータは haigou_data.js(GameWith図鑑)、ルートは haigou.js の最短ルート計算(進行度=クリア後)を使う。
// やることの中身は攻略知識(../攻略知識/notes_*.md)のまとめ。
(function(){
if(!window.HG)return;
const {BY,esc,ico,chip,routeAt}=HG;
const $=s=>document.querySelector(s);
const root=$('#endgame');if(!root)return;

// ---------- 1. クリア後にやること(おすすめ順) ----------
const TODO=[
 ['flower','生命樹の花を全部咲かせる','全開花で戦闘メンバーの経験値1.2倍・スタンバイと預かり所は2倍。メタルキング1体の経験値(44万→49万)の差はこれ。1ステージ10分以内','#flower','🌸 生命樹の花'],
 ['kandata','【期限12/16】共闘のカンダタ戦を回す','報酬の<b>超元気玉・超ちからのたね</b>はカンダタ戦でしか手に入らない(12/16以降は報酬が変わる可能性)。がいこつけんし+聖鳥エルロの編成で安定','#lv','⑤ 共闘'],
 ['metal','メタルキング狩りでパーティをLv100に','タイジュ地方3か所(果汁の滝のほとり・毒リンゴの森・キャベツ畑)/クリア後は魔界パインパレス入口にも出る。背後から接触で先制、数が少なければロード','#lv','⑤ レベル上げ'],
 ['acc','アクセ強化で「大」の恩恵を作る','<b>ゴールドアップ大・アイテム%アップ大・経験値アップ大</b>はスタンバイに付けても効く(大と小は重複しない)。周回役には<b>ミラクル攻撃</b>。魔界で冠(5万G)が買える','#lv','⑤ アクセ強化レシピ'],
 ['boss','愁嘆の魔巣の裏ボス6体マラソンで金策+証集め','1階ジャミ→4階ゴンズ→7階ゲマ→9階イブール→13階ミルドラース→頂上エスターク。別の地方へルーラして戻ると復活。6体約7分で約90万G(超元気玉+ゴールドアップ大)。狩り役はLキメラ×2(ジャミ・ゴンズだけ)/L魔戦士ルギウス×2/Lケイローン×2+ミラクル攻撃','#lv','⑤ 金策'],
 ['keiron','最初のXランク「ケイローン」を作る','Xで一番簡単(サージタウス×キラーマジンガ)。<b>闘技場Dクラス優勝後</b>から配合できる。Lにすれば裏ボス周回の主力','#xlist','下のXランク一覧'],
 ['gold','ゴールデンスライムのスカウト艦隊','4体でかしこさアップ4・3+インテリ、性格れいせい、かしこさの冠で賢さ2000超 → 他国マスターやXランクもスカウトしやすい。メタル狩りと兼ねるなら性格ちょとつもうしん','#mons','④ おすすめ配合'],
 ['arena','闘技場Sクラス(通常・共闘)','通常S=受付1万G・報酬は特上しもふり肉10個+万能の冠/共闘S=参加費2万G・スタンバイも出場。ブオーンは回復呪文で怒らせ、激怒2R後のダウン中に弱点の水で','#lv','⑤ 共闘S'],
 ['kyoto','オンライン共闘の周回とタマゴ限定スキル','日替わり共闘はロックちょうのマダンテ編成+その日のボスの○○キラー冠。強さ3以上のタマゴから限定スキル(かけだし術士・ダークファイター・竜の片鱗・風の舞)→剣聖・覇竜などへ。「1人で遊ぶ」はSwitch Online不要','#skillevo','🧬 スキル派生'],
 ['master','真モンスターマスターへの道(全50戦)','負けると1戦目から。配られた子とショップの激安Gランク卵で系統をずらせばBランクまで作れる。スカルドン+キングジョーカー×2(根に持つタイプの身代わり)で勝率約9割という例。最後の相手はエスターク','#lv','⑤'],
 ['finish','本命モンスターの仕上げ','①スキル → ②プラス値(+80のストックがあるとXを+100にしやすい)→ ③系統ボーナスを見て最後の配合 → ④<b>Lv1のうちに性格の本</b> → ⑤サイズの種 → ⑥レベル上げ → ⑦○○のたね → ⑧アクセ','#mons','④ 育成'],
 ['seed','お別れでたねを稼ぐ','追憶のモグダンジョン(DLC)3層でGランク・全系統を集め、メタルキング狩りでLv90〜100にしてからまとめてお別れ → 1体3個→6個','#care','⑥'],
 ['xall','Xランク10体をそろえる','ケイローン→神さま→竜神王→しんりゅう→ラーミア(表の頂点)、ケイローン→邪神ニズゼルファ→ゾーマ、竜神王→ダークドレアム、最後に真邪黒鳥テペル(裏の頂点)','#xmap','下の配合マップ'],
];
const EK='dqm4end';let est=JSON.parse(localStorage.getItem(EK)||'{}');

// ---------- 2. Xランク(おすすめの作る順) ----------
const XORD=['ケイローン','神さま','竜神王','しんりゅう','ラーミア','邪神ニズゼルファ','ゾーマ','エスターク','ダークドレアム','真邪黒鳥テペル'];
const XNOTE={
 'ケイローン':['Xで一番簡単','2体の特殊配合だけ。素材はストーリー中に作れる。特性れんぞく×6、Lで全体攻撃。Lケイローン×2+ミラクル攻撃のアクセで愁嘆の魔巣の7階以降を周回できる。【12/15 対戦での評価】2位S。Lは休み・眠り・混乱・即死がすべて無効で属性の弱点なし(かなめた「最強XモンスターランキングTOP10」)【12/23】Sサイズ(1枠)にすると2〜3回行動が付かず、れんぞく×6(通常攻撃1回が6発に分かれ1発は弱い)だけ。複数回行動させたいならL(2枠)で(最新ゲーム解説CH「手放せない最強Sランクモンスター8選」)'],
 '神さま':['2番目に作りやすい','2体の特殊配合。竜神王の素材。ケイローン→神さま→竜神王の順が作りやすいという声。【12/15 対戦での評価】8位B(かなめた「最強XモンスターランキングTOP10」)'],
 '竜神王':['しんりゅう・ダークドレアムの素材','竜王・はくりゅうおう・暗黒神ラプソーン・神さまの4体配合。会心率アップ超・プレッシャー。【12/21】Lサイズにすると2回行動・光ブレイク大が付く(KYOHEI GAMES「クリア後にやるべきこと!」・GameWith図鑑で確認)。【12/15 対戦での評価】9位C(かなめた「最強XモンスターランキングTOP10」)'],
 'しんりゅう':['ラーミアの素材','竜神王・グレイナル・ほうおう・スノードラゴンの4体配合。特性ふっかつの祈り。【12/15 対戦での評価】3位S。Sサイズでも硬く1枠で使える(かなめた「最強XモンスターランキングTOP10」)'],
 'ラーミア':['表の頂点・回復役の頂点','しんりゅう×聖鳥テペル。特性「再生」=倒れても2ラウンド後にHP1で復活。【12/15 対戦での評価】5位A(かなめた「最強XモンスターランキングTOP10」)'],
 '邪神ニズゼルファ':['ゾーマの素材(いちばん大変)','素材にケイローン(X)が入る。会心完全ガード。【12/15 対戦での評価】6位A。属性の弱点なし・会心完全ガードが今の環境に刺さる(かなめた「最強XモンスターランキングTOP10」)'],
 'ゾーマ':['氷の打ち分け','固有スキルで氷の呪文(マヒャデドス)・特技(氷結のじゅばく)・ブレス(絶対零度)がそろう。闇は無効、弱点は電撃と光。素材はキングヒドラ・バラモスゾンビが楽、シドーが大変、ニズゼルファが一番大変。【12/15 対戦での評価】7位B(かなめた「最強XモンスターランキングTOP10」)'],
 'エスターク':['真邪黒鳥テペルの素材','愁嘆の魔巣の頂上にいる裏ボス。素材はデスピサロ・ランディオル大帝・ミルドラース・ブオーン。【12/15 対戦での評価】10位C。HPは全モンスター1位だが、???キラーで落ちやすく会心も出にくい(かなめた「最強XモンスターランキングTOP10」)'],
 'ダークドレアム':['攻撃力1位','素材に竜神王(X)が入る。闘技場Sの先発にも。Lでも1〜2回行動のまま。【12/15 対戦での評価】1位S(かなめた「最強XモンスターランキングTOP10」)'],
 '真邪黒鳥テペル':['裏の頂点','素材にゾーマ・エスターク・ダークドレアムのX3体が入る。今作は配合で作れる。【12/15 対戦での評価】4位A。心眼+2〜3回行動でX最速、ザラキより殴る方が強いという評価(かなめた「最強XモンスターランキングTOP10」)'],
};
const xOf=n=>BY[n]&&BY[n].r==='X';
function recipes(m){return [...(m.sp||[]).map(r=>['2体',r]),...(m.q||[]).map(r=>['4体',r])]}
function partsOf(m){const out=[];recipes(m).forEach(([,r])=>r.split('×').forEach(t=>out.push(t.trim())));return out}
// そのXを作るのに必要なXランク(素材の中のX、さらにその中のX…)
function needX(n,acc=new Set()){const m=BY[n];if(!m)return acc;partsOf(m).forEach(p=>{if(xOf(p)&&!acc.has(p)){acc.add(p);needX(p,acc)}});return acc}
const XSET=new Set(XORD);
const R=n=>routeAt(n,7);
const RS=n=>routeAt(n,7,XSET);// 素材のXは別の表に任せる
function howShort(n){
  const m=BY[n];if(!m)return '';
  const rs=recipes(m);
  if(rs.length)return rs.map(([k,r])=>`${k==='4体'?'4体配合 ':''}${esc(r)}`).join(' / ');
  if(m.kt)return '系統配合 '+esc(m.kt.join(' / '))+`(どちらかが${m.r})`;
  if(m.sc)return '🎯 '+esc(m.sc[0].replace('-',' ・ '))+(m.sc.length>1?` ほか${m.sc.length-1}か所`:'');
  return '';
}

function todoHTML(){
  return `<ul class="chk" id="endchk">${TODO.map(([k,t,d,href,lbl])=>`<li data-k="${k}"><input type="checkbox"><div><b>${t}</b><span class="d">${d}</span>${href?`<a class="egl" href="${href}">→ ${lbl}</a>`:''}</div></li>`).join('')}</ul>
  <div class="pg"><div id="egpg"></div></div><p class="note" id="egpgt"></p>`;
}
function xCard(n,i){
  const m=BY[n],[tag,txt]=XNOTE[n]||['',''],r=R(n),nx=[...needX(n)];
  const steps=r.b?(r.b.how.t==='own'?'手持ち':`配合 約${r.b.steps}回`):'ルート不明';
  return `<div class="card egx" data-x="${esc(n)}"><span class="tag">${i+1}</span>${ico(m,'hgci')}<b class="t">${esc(n)}</b> <span class="kei">${esc(m.f)}系</span>
   <p class="egt">${esc(tag)}</p>
   <div class="mix">${recipes(m).map(([k,rc])=>`<div>${k==='4体'?'<span class="hgt kt">4体配合</span> ':''}${rc.split('×').map(t=>chip(t.trim())).join('<span class="op">×</span>')}</div>`).join('')}</div>
   <p class="note">${esc(txt)}</p>
   <p class="note">特性:${m.ab.map(esc).join('・')}${m.abl?`/Lで ${m.abl.map(esc).join('・')}`:''}</p>
   <p class="note">🧮 全部スカウトから作ると <b class="gold">${steps}</b>${nx.length?`/途中で必要なX:${nx.map(esc).join('・')}`:''}</p>
   <a class="egl" href="#x-${esc(n)}">→ 配合表を見る</a></div>`;
}
function mapHTML(){
  const ch=[['ケイローン','邪神ニズゼルファ','ゾーマ','真邪黒鳥テペル'],['神さま','竜神王','しんりゅう','ラーミア'],['竜神王','ダークドレアム','真邪黒鳥テペル'],['エスターク','真邪黒鳥テペル']];
  return `<div class="egmap">${ch.map(c=>`<div class="egrow">${c.map(n=>chip(n)).join('<span class="egar">➜</span>')}</div>`).join('')}</div>
  <p class="note">矢印の右のXを作るには、左のXが素材として必要(4体配合の祖先に入る)。真邪黒鳥テペルを作るには、ほかのX ${needX('真邪黒鳥テペル').size}体(${[...needX('真邪黒鳥テペル')].map(esc).join('・')})を順に作ることになります。</p>`;
}
function tableHTML(n){
  const m=BY[n],r=R(n);
  const parts=[...new Set(partsOf(m))];
  let h=`<details class="box egd" id="x-${esc(n)}"><summary>${ico(m,'hgi')}<b>${esc(n)}</b> <span class="note">${recipes(m).map(([k,rc])=>(k==='4体'?'4体 ':'')+esc(rc)).join(' / ')}</span></summary>`;
  h+=`<table class="egtb"><tr><th>素材</th><th>ランク</th><th>作り方・入手</th></tr>${parts.map(p=>{const pm=BY[p];return `<tr><td>${chip(p)}</td><td class="c">${pm?pm.r:''}</td><td>${pm?howShort(p):'系統なら何でもOK'}</td></tr>`}).join('')}</table>`;
  h+=`<p class="note">4体配合は「祖先4体の組み合わせ」。たとえば ①×② で親A、③×④ で親B を作り、親A×親B で完成(間の親は何でもOK)。</p>`;
  const rs=RS(n),nx=[...needX(n)].filter(x=>partsOf(m).includes(x));
  if(rs.b&&rs.html){
    const acc=Object.entries(rs.acc);
    h+=`<p>全部スカウトから作ると 配合 約<b class="gold">${r.b.steps}</b>回${nx.length?`(素材のX ${nx.map(x=>`<a class="egl" href="#x-${esc(x)}">${esc(x)}</a>`).join('・')} の分を含む)`:''}。集める仲間${nx.length?'(素材のXを除く)':''}:</p><div class="hgl">${acc.map(([k,v])=>`<div>${chip(k)} ×${v}${XSET.has(k)?' 👑':''}</div>`).join('')}</div>`;
    h+=`<p class="note" style="margin-bottom:2px">🏆 配合トーナメント表(左の素材から順に配合→右端が完成)。<span class="bkhint">横にスクロールできます →</span></p><div class="bkw">${rs.html}</div>`;
  }
  h+=`<p class="note">手持ちに登録したモンスター(🔍配合検索の「持ってる」)はルートから省きます。<a href="#" data-m="${esc(n)}">🔍配合検索でくわしく</a></p></details>`;
  return h;
}

function render(){
  root.querySelector('#egtodo').innerHTML=todoHTML();
  root.querySelector('#egx').innerHTML=`<div class="cards">${XORD.filter(n=>BY[n]).map(xCard).join('')}</div>`;
  root.querySelector('#egmapw').innerHTML=mapHTML();
  root.querySelector('#egtab').innerHTML=XORD.filter(n=>BY[n]).map(tableHTML).join('');
  paint();
}
function paint(){
  const items=[...root.querySelectorAll('#endchk li')];let d=0;
  items.forEach(li=>{const on=!!est[li.dataset.k];li.classList.toggle('done',on);li.querySelector('input').checked=on;if(on)d++});
  $('#egpg').style.width=(d/items.length*100)+'%';$('#egpgt').textContent=d+' / '+items.length+' 完了';
}
root.addEventListener('click',e=>{
  const a=e.target.closest('a.egl');
  if(a&&a.getAttribute('href').startsWith('#x')){e.preventDefault();const id=decodeURIComponent(a.getAttribute('href').slice(1));const t=id==='xlist'?$('#egx'):id==='xmap'?$('#egmapw'):document.getElementById(id);if(t){if(t.tagName==='DETAILS')t.open=true;t.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(a)return;// 他タブへのリンクはそのまま
  const li=e.target.closest('#endchk li');if(li){est[li.dataset.k]=!est[li.dataset.k];localStorage.setItem(EK,JSON.stringify(est));paint();return}
  const m=e.target.closest('[data-m]');if(m){e.preventDefault();location.hash='#search';setTimeout(()=>HG.detail(m.dataset.m),50)}
});
render();
// 手持ちを変えたらルートが変わるので、タブを開くたびに描き直す
window.addEventListener('hashchange',()=>{if(location.hash==='#endgame')render()});
})();
