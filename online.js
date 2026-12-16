// 🤝 共闘・対戦タブ。共闘イベント・日替わりボス・対戦でよく見るモンスター。データはこのファイルの ONLINE(朝の自動更新で書き換える)
(function(){
const box=document.getElementById('online');if(!box||!window.HG)return;
const ONLINE={
 checked:'2026-12-17',
 events:[ // 期間限定イベント(新しい順)
  {n:'竜王',until:'12月30日(水) 23:59まで',now:true,weak:'水属性',reward:'タマゴ×3(限定スキルが出る)+超元気玉・超すばやさのたね・オリハルコン など(ランダム10枠)',
   party:[['ソイソルジャー','Lサイズで特性「超ドラゴンキラー」。ドラゴン系の竜王に効く'],['聖鳥エルロ','回復・リザオラル役'],['ゾーマ','別案:覚醒術士を持たせたゾーマ+聖鳥エルロ']],
   tip:'10ラウンドのうちに「休み(疲れ)」のターンを2回作ると倒しやすい。',src:'GameWith(他の攻略サイトではまだ載っていない情報。開始日の記載なし)'},
  {n:'カンダタ',until:'12月16日で終了',now:false,weak:'弱点属性なし(回復・弱体化で怒りやすい)',reward:'タマゴ×3+超元気玉・超ちからのたね・オリハルコン など',
   party:[['がいこつけんし','Lサイズで特性「超？？？キラー」'],['聖鳥エルロ','リザオラル役']],tip:'',src:'GameWith・DQM4攻略配合大全'},
  {n:'キングレオ',until:'12月4日で終了',now:false,weak:'',reward:'',party:[],tip:'同じ期間にクリスタルスライム・マッスルガードも',src:'DQM4攻略配合大全'}
 ],
 today:{date:'12/17',note:'GameWith(12/17 0:48更新)の「開催中」表示。日付の明記がないので、ゲーム内で確認してください',list:[['★★★','サージタウス','タマゴ×3'],['★★','ずしおうまる','タマゴ×2'],['★','キングスライム','タマゴ×1']]},
 daily:[ // 日替わり(つよさ3 / 2 / 1)
  ['12/3','アルゴングレート','バッファロン','ひとくいそう'],['12/4','キングレオ','クリスタルスライム','マッスルガード'],['12/5','キラーマシン','ゆうれいせんちょう','ザイル'],
  ['12/6','ゴッドライダー','バトルレックス','エテポンゲ'],['12/7','おやぶんゴースト','ずしおうまる','キングスライム'],['12/8','ゴールデンゴーレム','ダンビラムーチョ',''],
  ['12/9','マムー','スノーホムンクルス',''],['12/10','コスモファントム','フーラズーラ','']
 ],
 pvpTop:['ダークドレアム','ワルぼう','わたぼう','ケイローン','聖鳥エルロ','ギュメイ将軍','ゴールデンスライム','シャンタク'],
 pvpNext:['ぴぴぼう','ビッグハット','しんりゅう','ゴレオン将軍','邪神の子','真邪黒鳥テペル'],
 tier:[ // note「発売初週 対戦環境最強ランキング」(1000戦以上の体感・12/10)
  ['Tier1 環境を回す側',['ダークドレアム(L)','スカルドン(L)','ビッグハット']],
  ['Tier2 どの環境でも見る',['ダークドレアム','わたぼう','しんりゅう','しんりゅう(L)']],
  ['Tier3 対策必須',['邪神の子(L)','ケイローン(L)','ワルぼう','聖鳥エルロ','ぴぴぼう','サージタウス','魔犬レオパルド','メガトンケイル','プロトキラー','ゴールデンスライム(L)','メガトンケイル(L)']]
 ],
 parties:[
  ['居合一閃の速攻型','ダークドレアム(L)+ビッグハット+ギュメイ将軍','心眼+居合一閃で「みがわり」を無視して落とす','ggene 12/15'],
  ['ドレアム+妨害型','ダークドレアム(L)+ワルぼう+ぴぴぼう','ワルぼうの いてつくはどう・みがわり、ぴぴぼうのバイキルトで支える','Pokelog 12/7'],
  ['Lサイズ2体の耐久型','スカルドン(L)+しんりゅう(L)','根に持つタイプで耐えて返す','ggene 12/15'],
  ['ケイローン型','ケイローン(L)+聖鳥エルロ(L)','れんぞく×6の全体攻撃+回復・蘇生','Pokelog 12/7'],
  ['Sサイズ4体型','ギュメイ将軍+キラーマジンガ+ぴぴぼう+ゴールデンスライム','居合一閃とバフで速攻','Pokelog 12/7']
 ]
};
const {esc,chip}=HG;
const nm=s=>{const m=s.match(/^(.+?)(\((L|S)\))?$/);return chip(m[1],m[3]?`<i class="kfi">${m[3]}</i>`:'')};
const mons=s=>s.split('+').map(x=>nm(x.trim())).join('<span class="op">+</span>');
let h=`<p class="note">確認日 ${ONLINE.checked}。期間・報酬は攻略サイトの記載をまとめたものです(公式のお知らせとは未照合)。<b>モンスター名をタップすると🔍配合検索で作り方が開きます。</b>毎朝6時の自動更新でここも見直します。</p>`;
h+=`<h3>🤝 共闘イベント(期間限定)</h3>`;
ONLINE.events.forEach(e=>{
 h+=`<div class="card ${e.now?'best':''}" style="margin:8px 0;${e.now?'':'opacity:.75'}">${e.now?'<span class="tag">開催中</span>':'<span class="tag" style="background:#888">終了</span>'}<div>${chip(e.n)} <b>${esc(e.until)}</b></div>`;
 if(e.weak)h+=`<p>弱点:${esc(e.weak)}</p>`;
 if(e.reward)h+=`<p>報酬:${esc(e.reward)}</p>`;
 if(e.party.length)h+=`<p>おすすめ:</p><ul>${e.party.map(([n,w])=>`<li>${chip(n)} ${esc(w)}</li>`).join('')}</ul>`;
 if(e.tip)h+=`<p>💡 ${esc(e.tip)}</p>`;
 h+=`<p class="note">出典:${esc(e.src)}</p></div>`;
});
h+=`<h3>📅 日替わり共闘</h3><p class="note">毎日0時に入れ替わり。つよさ★1〜★3で、勝つとタマゴが★の数だけもらえます。<b>ボスの系統に合わせて「○○キラー」を付ける</b>と楽になります(マダンテ編成・系統の組み替えは <a href="#lv">⑤</a> の共闘の項目)。</p>`;
h+=`<div class="box"><b>今日(${ONLINE.today.date})の表示</b><ul>${ONLINE.today.list.map(([s,n,r])=>`<li>${s} ${chip(n)} <span class="note">${r}</span></li>`).join('')}</ul><p class="note">${esc(ONLINE.today.note)}</p></div>`;
h+=`<details class="note"><summary>これまでの日替わりボス(系統の傾向を見る用)</summary><table><tr><th>日付</th><th>★★★</th><th>★★</th><th>★</th></tr>${ONLINE.daily.map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map(n=>`<td>${n?chip(n):'−'}</td>`).join('')}</tr>`).join('')}</table><p>出典:ggene(12/12付・表は12/10まで)。12/11〜16は見つかっていません。</p></details>`;
h+=`<div class="box"><b>共闘のルール</b><ul><li>10ラウンド以内に倒せないと負け</li><li>最大4人。「ひとりで遊ぶ」ならNPCと挑めて、Switch Onlineなどの加入は不要(ネット接続は必要)・報酬も同じ</li><li>タマゴの色は 白→銀→金→虹 の順に高ランクが出やすい</li><li>タマゴ限定スキル:<b>覚醒術士</b>・<b>剣聖</b>(覚醒術士の素材 かけだし術士・ダークファイター・竜の片鱗 も共闘報酬で集まる)</li></ul></div>`;
h+=`<h3>⚔ オンライン対戦(ランクマッチ)でよく見るモンスター</h3><div class="warn">公式の<b>使用率ランキングは出ていません</b>(公式発表・攻略サイトとも、採用率の数字は見つかりませんでした)。下は攻略記事4本(12/5〜12/15)で名前が挙がった回数でまとめた「よく見る順」です。</div>`;
h+=`<div class="box"><b>ほぼ全部の記事で上位</b><div class="hgl">${ONLINE.pvpTop.map(n=>`<div>${chip(n)}</div>`).join('')}</div><b>3本で上位</b><div class="hgl">${ONLINE.pvpNext.map(n=>`<div>${chip(n)}</div>`).join('')}</div></div>`;
h+=`<details class="note" open><summary>体感ランキング(note「発売初週 対戦環境最強ランキング」・1000戦以上の対戦で「よく目にした」順・12/10)</summary>${ONLINE.tier.map(([t,a])=>`<p><b>${esc(t)}</b></p><div class="hgl">${a.map(n=>`<div>${nm(n)}</div>`).join('')}</div>`).join('')}<p>(L)=Lサイズ。Tier4以下は元の記事へ。</p></details>`;
h+=`<h4>よく見るパーティの型</h4><table><tr><th>型</th><th>メンバー</th><th>ねらい</th></tr>${ONLINE.parties.map(([t,m,w,s])=>`<tr><td><b>${esc(t)}</b><br><small>${esc(s)}</small></td><td>${mons(m)}</td><td>${esc(w)}</td></tr>`).join('')}</table>`;
h+=`<div class="box"><b>対戦のポイント</b><ul><li>「みがわり」持ち(ワルぼう・ビッグハット・ゴールデンスライム・わたぼう)が多い → <b>いてつくはどう</b>・<b>心眼+居合一閃</b>で崩すのが定番</li><li>ランクは7段階(ビギナー〜レジェンド)。勝ってランクポイントを貯めると昇格・報酬</li><li>Switch・PS5・Xboxは有料オンライン加入が必要(Steam版は不要)/マスターのオーラは対戦では発動しない/コマンド入力は約30秒</li></ul></div>`;
h+=`<p class="note">出典:<a href="https://gamewith.jp/monsters4/583058" target="_blank" rel="noopener">GameWith オンライン共闘</a>/<a href="https://dqm4.gmnavi.jp/online/limited-coop-quests/" target="_blank" rel="noopener">DQM4攻略配合大全 期間限定クエスト</a>/<a href="https://ggene.site/dqm4/dqm4-higawari-kyoutou/" target="_blank" rel="noopener">ggene 日替わり共闘</a>/<a href="https://note.com/tintinaburation/n/ncba783eb6f53" target="_blank" rel="noopener">note 発売初週 対戦環境最強ランキング</a>/<a href="https://lifematome.blog/dqm4-online-kankyoutop/" target="_blank" rel="noopener">Pokelog 環境トップパーティ</a>/<a href="https://lifematome.blog/dqm4-online-match/" target="_blank" rel="noopener">Pokelog TOP100</a>/<a href="https://ggene.site/dqm4/dqm4-rankma-legend/" target="_blank" rel="noopener">ggene レジェンド帯パーティ</a></p>`;
document.getElementById('olout').innerHTML=h;
box.addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){e.preventDefault();location.hash='#search';setTimeout(()=>HG.detail(m.dataset.m),50)}});
})();
