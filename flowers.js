// 🌸 生命樹の花チェック(全75)。データ= flowers_data.js(Game8 841462 の一覧から生成)
(function(){
const KEY='dqm4flower';let st=JSON.parse(localStorage.getItem(KEY)||'{}');
const TIP={
 0:'1〜5はカラット荒野、6〜9はカレキ平原、10〜15はジメジメ湿原。最初の地方。15個ぜんぶ咲かせると序盤のレベル上げ・スカウトが楽になります(攻略動画4本で「最優先」)。',
 1:'1〜6はトコナッツ海岸、7〜15はうずしお海底。攻略動画によると、右下と左上の花は水中から上がった先にあります。',
 2:'1〜5はヒガンノ竹林、6〜10はシデン棚田、11〜15はからくり庭園(からくり屋敷のまわり)。',
 3:'Game8の説明では1〜5がゴウセツ岳、6〜13がシバレル雪原、14〜15がガチゴチ氷河。GameWithは1〜11をゴウセツ岳、12〜13をシバレル雪原と呼んでいます(場所は同じで、エリアの区切り方が違うだけ)。北側(ゴウセツ岳)は「わざわいの塔・入口」にルーラして降りると回りやすい。',
 4:'リョクオー平野・ネクタリア湖・果汁滝のほとり・豊作の神殿・毒リンゴの森・もぎもぎ台地に散らばっています。'
};
const box=document.getElementById('flout');if(!box)return;
let only=false;
function mapHTML(m){
 return `<div class="flm"><div class="flmt">🗺 ${m.n}</div><div class="flmw"><img src="${m.img}" alt="${m.n}の全体マップ" loading="lazy" referrerpolicy="no-referrer">${m.p.map(([id,no,x,y])=>`<a class="flp ${st[id]?'ok':''}" style="left:${x}%;top:${y}%" data-go="${id}" title="花${no}">${st[id]?'✓':no}</a>`).join('')}</div><div class="note" style="text-align:right">ピンをタップ→その花の説明へ|✓=咲かせた花|地図:Game8</div></div>`;
}
function render(){
 let all=0;
 const html=FL_REG.map((reg,ri)=>{
  const fs=FL.filter(f=>f.r===ri),d=fs.filter(f=>st[f.id]).length;all+=d;
  const li=fs.filter(f=>!only||!st[f.id]).map(f=>`<li data-id="${f.id}" class="${st[f.id]?'done':''}"><input type="checkbox" ${st[f.id]?'checked':''}><div><b>花${f.no}</b>${f.g?` <span class="flg">${f.g}</span>`:''} <span class="d">${f.d}</span><span class="flb"><a class="maplink" href="${f.m.replace('/original','/show')}" target="_blank" rel="noopener">🗺 地図で場所</a><a class="maplink fll" href="${f.l}" target="_blank" rel="noopener">📷 見た目</a></span></div></li>`).join('');
  return `<details class="flr" ${d<fs.length?'open':''}><summary><b>${reg}</b> <span class="flc ${d===fs.length?'y':''}">${d} / ${fs.length}${d===fs.length?' ✅':''}</span></summary><div class="bar"><i style="width:${d/fs.length*100}%"></i></div><p class="note">${TIP[ri]||''}</p>${FL_MAPS.filter(m=>m.r===ri).map(mapHTML).join('')}<ul class="chk">${li||'<li class="note" style="cursor:default">ぜんぶ咲かせました🌸</li>'}</ul></details>`;
 }).join('');
 box.innerHTML=html;
 document.getElementById('flpg').style.width=(all/FL.length*100)+'%';
 document.getElementById('flpgt').textContent=all+' / '+FL.length+' 開花';
}
box.addEventListener('click',e=>{
 const pin=e.target.closest('a.flp');
 if(pin){e.preventDefault();const li=box.querySelector(`li[data-id="${pin.dataset.go}"]`);if(li){li.scrollIntoView({block:'center',behavior:'smooth'});li.classList.add('flash');setTimeout(()=>li.classList.remove('flash'),1500)}return}
 if(e.target.closest('a'))return;
 const li=e.target.closest('li[data-id]');if(!li)return;
 e.preventDefault();const id=li.dataset.id;st[id]=!st[id];if(!st[id])delete st[id];
 localStorage.setItem(KEY,JSON.stringify(st));render();
});
document.getElementById('flonly').addEventListener('change',e=>{only=e.target.checked;render()});
render();
})();
