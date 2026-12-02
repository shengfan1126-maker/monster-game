/* 魔物篇｜ui.js：畫面：狀態列、分頁、故事、卡片。
   所有 .js 共用同一個全域範圍，載入順序見 index.html；改之前先讀 README.md。 */
/* ═════════ 畫面 ═════════ */
function render(){
  const M=$("main");
  if(!S){ M.innerHTML=startHTML(); bindStart(); return; }
  gearSync();   /* v0.63：裝備欄 */
  if(BAGOPEN){bbody.innerHTML=bagCardHTML();bsheet.classList.add("open")}   /* v0.70：故事頁的背包彈出頁跟著更新 */
  M.innerHTML=statusHTML()+tabsHTML()+`<div class="panel">${panelHTML()}</div>`;
  M.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;ALLYMSG=null;render()});
  if(TAB==="story") bindStory();
  if(TAB==="skill"||(BAGOPEN&&TAB!=="story")) bindBag();   /* v0.63；v0.70 背包彈出頁 */
  if(TAB==="nest") bindNest();
  if(TAB==="map") bindMap();
  if(TAB==="record"){document.querySelectorAll("[data-kst]").forEach(b=>b.onclick=()=>kingAct("study",b.dataset.kst));const u=$("uhgo");if(u)u.onclick=()=>uniHeal(($("uhsel")||{}).value)}
  if(TAB==="record") document.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{const k=b.dataset.rt;if(RT!==k){RT=k;render();return}RT="";retireAt(k)});
  if(TAB==="skill") document.querySelectorAll("[data-sd]").forEach(b=>b.onclick=()=>{const i=+b.dataset.sd;if(SD!==i){SD=i;render();return}SD=-1;const s=S.skills[i];if(s&&!isUq(s)&&!s.past&&!S.err){S.skills.splice(i,1);SWI=[];SWO=[];MG=[];MGK="";const n=[];fillAct(n);if(n.length)S.log.push(sysEntry(n.join("\n")))}save();render()});
  if(TAB==="skill") document.querySelectorAll("[data-sw]").forEach(b=>b.onclick=()=>{const i=+b.dataset.sw;SWI=SWI.includes(i)?SWI.filter(x=>x!==i):[...SWI,i];render()});
  if(TAB==="skill") document.querySelectorAll("[data-sx]").forEach(b=>b.onclick=()=>{const i=+b.dataset.sx;SWO=SWO.includes(i)?SWO.filter(x=>x!==i):[...SWO,i];render()});
  if(TAB==="skill"&&$("swdo"))$("swdo").onclick=()=>swapSkills();
  if(TAB==="skill"){const ce=$("coreeat");if(ce)ce.onclick=()=>{if(ce.dataset.ok!=="1"){ce.dataset.ok="1";ce.textContent="確定吃掉？吃了不能撤回，回家就少一顆核心";return}coreEat()};   // v0.56
    document.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>corePick(+b.dataset.cp));
    document.querySelectorAll("[data-ab]").forEach(b=>b.onclick=()=>{if(b.dataset.ok!=="1"){b.dataset.ok="1";b.textContent="確定吸收？不能撤回，秘寶會消失";return}absorb(b.dataset.ab)})}
  if(TAB==="skill") document.querySelectorAll("[data-mg]").forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.mg.split("|"),n=+i;if(MGK!==k){MGK=k;MG=[]}MG=MG.includes(n)?MG.filter(x=>x!==n):MG.length<5?[...MG,n]:MG;render()});
  if(TAB==="skill"&&$("mgdo"))$("mgdo").onclick=()=>mergeSkills();
  if(TAB==="skill"||TAB==="story"||BAGOPEN) document.querySelectorAll("[data-di]").forEach(b=>b.onclick=()=>{const i=+b.dataset.di;if(DI!==i){DI=i;render();return}DI=-1;const it=S.items[i];BI=-1;SLOTPICK=-1;if(it!=null){S.items.splice(i,1);if(!S.items.includes(it))delete S.mat[it]}save();render()});
  if(TAB==="skill"||BAGOPEN) document.querySelectorAll("[data-cd]").forEach(b=>b.onclick=()=>{const i=+b.dataset.cd;if(CD!==i){CD=i;render();return}CD=-1;S.corpses.splice(i,1);save();render()});
  if(TAB==="skill") document.querySelectorAll("[data-ut]").forEach(b=>b.onclick=()=>{const i=+b.dataset.ut;
    if(UT!==i){UT=i;render();return} S.tags.splice(i,1);UT=-1;save();render()});
}
function startHTML(){
  const has=!!load();
  return `<div class="start">
    <h2>灰岩洞</h2>
    <p>你記得自己死過一次。<br>醒來時，你是一窩哥布林裡最晚長大的那一隻。</p>
    <input id="pname" maxlength="12" placeholder="你叫什麼名字？" autocomplete="off">
    <button class="big" id="pgo">醒來</button>
    ${has?`<button class="ghost" id="pcont">繼續上次的進度</button>`:""}
    <button class="ghost" id="pimp">匯入存檔</button>
    ${(PROV==="gemini"?ls.g("gm_key"):PROV==="or"?ls.g("or_key"):(ls.g("gm_key")||ls.g("or_key")))?"":`<p style="margin-top:18px">開始前先點右上角 ⚙ 填 Gemini 或 OpenRouter 的 key。</p>`}
  </div>`;
}
function bindStart(){
  $("pgo").onclick=()=>{
    const nm=$("pname").value.trim()||"無名";
    S=newGame(nm); heal(); S.log.push({who:"gm",kind:"sys",alts:[{text:`${OPENING}\n\n${GIFT_TXT}`,opts:OPEN_OPTS.slice()}],i:0}); S.opts=OPEN_OPTS.slice(); TAB="story"; save(); render();
  };
  $("pname").onkeydown=e=>{if(e.key==="Enter")$("pgo").click()};
  if($("pcont"))$("pcont").onclick=()=>{S=load();heal();render()};
  $("pimp").onclick=()=>impfile.click();
}
function statusHTML(){
  const hpc=S.hp<=Math.ceil(S.hpMax/4)?"low":"";
  return `<div class="stat">
    <span class="nm">${esc(S.name)}</span>
    <span><span class="k">${esc(S.sub?S.sub.name:"哥布林")}・${S.stage}</span><b>${S.lv}</b></span>
    <span class="${hpc}"><span class="k">HP</span><b>${S.hp}/${S.hpMax}</b></span>
    <span><span class="k">MP</span><b>${S.mp}/${S.mpMax}</b></span>
    <span><span class="k">存在值</span><b>${S.exist}/${existMax(S.lv)}</b></span>
    <span><span class="k">第</span><b>${S.day}</b><span class="k">天</span> <b>${pad2(S.hour)}:${pad2(S.min||0)}</b><span class="k">${PERIOD(S.hour)}</span></span>
    ${heatLv()>=1?`<span class="${heatLv()>=3?"low":""}"><span class="k">注目</span><b>${HEAT[heatLv()].n}</b>${S.raid&&S.raid.seen&&!S.raid.now?`<span class="k">・${Math.max(0,Math.ceil((S.raid.due-nowH())/24))} 天</span>`:""}</span>`:""}
    <span class="loc">📍 ${esc(S.loc)}${S.loc.includes(S.at)?"":`（${esc(S.at)}）`}${S.party.some(p=>p.with)?`　·　同行：${S.party.filter(p=>p.with).map(p=>esc(p.n)+(p.tags.length?`【${p.tags.join("")}】`:"")).join("、")}`:""}${S.tags.length?"　·　"+S.tags.map(t=>`<span class="tg ${/飢餓|瀕死|中毒|流血|腹痛/.test(t)?"bad":""}">${esc(t)}</span>`).join(""):""}</span>
  </div>`;
}
function tabsHTML(){
  const T=[["story","故事"],["skill","技能"],["nest","同伴・巢穴"],["map","地點"],["record","履歷"]];
  return `<nav class="tabs">${T.map(([k,n])=>`<button data-tab="${k}" class="${TAB===k?"on":""}">${n}</button>`).join("")}</nav>`;
}
function panelHTML(){
  if(TAB==="skill") return divineHTML()+coreHTML()+skillHTML();
  if(TAB==="nest") return nestHTML();
  if(TAB==="record") return recordHTML();
  if(TAB==="map") return mapHTML();
  return storyHTML();
}
function paras(t){
  return t.split(/\n+/).filter(s=>s.trim()).map(s=>{
    const sys=/^〈系統〉/.test(s.trim());
    return `<p class="${sys?"sys":""}">${esc(s.trim().replace(/^〈系統〉/,""))}</p>`;
  }).join("");
}
function pendingCheck(){const e=S.log[S.log.length-1];return e&&e.who==="gm"&&e.alts[e.i].check?e.alts[e.i].check:null}
function pendingFoe(){const e=S.log[S.log.length-1];return e&&e.who==="gm"&&e.kind==="resolve"&&e.alts[e.i].askFoe||null}
/* 判定成功、故事卻沒寫清楚對手的下場：讓玩家說 */
function foeFate(k){
  const f=pendingFoe(); if(busy||!f)return;
  const pre=snap(), notes=[], kind=f.name;
  S.log.push({who:"you",text:{dead:`${f.name}死了`,fled:`${f.name}逃了／投降了`,cap:`把${f.name}帶回巢穴`,up:`${f.name}還站著`}[k],pre});
  if(k==="dead")applyDefeat({name:f.name,kind,lv:f.lv,cls:f.cls,dead:true},notes);
  else if(k==="fled")applyDefeat({name:f.name,kind,lv:f.lv,cls:f.cls,dead:false},notes);
  else if(k==="cap"){gainExist(f.lv,notes,f.cls?1:0);facHit({name:f.name,kind},notes);capture({name:f.name,kind:raceOf(f.name)||kind,lv:f.lv,cls:f.cls},notes);S.lastFoe=null}
  else notes.push(`${f.name}還站著。要打倒牠，就再動手一次。`);
  S.log.push(sysEntry(notes.join("\n"))); save(); render();
}
function pendingCands(){const e=S.log[S.log.length-1];return e&&e.kind==="devour"&&e.alts[0].cands&&e.alts[0].cands.length?e.alts[0].cands:null}
function checkHTML(ch){
  const ci=checkInfo(ch);
  const lay=[...(ch.useSk?[weakSk(ch)?`<span class="adv">＋ 用「${esc(ch.useSk)}」</span><span class="dis">　物品等級低於對手：照樣有效，打完會壞、不能修</span>`:`<span class="adv">＋ 用「${esc(ch.useSk)}」</span>`]:[]),...advList(ch).map(x=>`<span class="adv">＋ ${esc(x)}</span>`),...ch.dis.map(x=>`<span class="dis">－ ${esc(x)}</span>`),...autoDis(ch).map(x=>`<span class="dis">－ ${esc(x)}</span>`),
    ...(allyDoOn(ch)?[`<span class="adv">＋ ${esc(allyDoOn(ch).n)}代打${allyDoBonus(ch)>1?"（等級夠，2 層）":""}</span>`]:[]),...(ch.war&&S.war&&S.war.foe&&S.war.foe.weak?[`<span class="adv">＋ 同伴指出的弱點：${esc(S.war.foe.weak)}</span>`]:[]),
    ...(ci.lvDiff?[`<span class="dis">－ 對方高你 ${ci.lvDiff} 級</span>`]:[])].join("");
  const war=ch.war&&S.war, raid=ch.raid&&S.raid;
  const sacs=war||raid?[["","不舍身"],...SAC_NEW.map(k=>[k,SAC[k]]),...S.skills.filter(x=>x.sys!=="Unique"&&!x.past).map(x=>[`sk:${x.n}`,`失去技能「${x.n}」`])]:[];
  const warBox=raid?`${ch.noSac?`<div class="note">亞當關掉了捨身：這一戰不能捨身。</div>`:`<div class="sacbox"><label>舍身（算兩項，傷殘是永久的）</label><select id="sacsel">${sacs.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></div>`}
    <div class="note" style="margin-top:6px">已經守住 ${S.raid.wins}・失守 ${S.raid.fails}。失守 ${Math.floor(S.raid.of/2)+1} 次巢穴就完了；守住 ${Math.floor(S.raid.of/2)+1} 次${S.raid.of>=5?"（大成功算兩次）":""}就贏。</div>`:war?`<div class="sacbox"><label>舍身（算兩項，傷殘是永久的）</label><select id="sacsel">${sacs.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join("")}</select></div>
    <div class="rtrow"><button class="tl" id="rtopen">${RETREAT?"不撤退了":"撤退…"}</button></div>
    ${RETREAT?`<div class="rtbox"><div class="note">撤退要犧牲回不來的東西：</div>
      ${S.party.map((p,k)=>`<button class="tl" data-rt="ally|${k}">讓 ${esc(p.n)} 斷後（牠會死）</button>`).join("")}
      ${SAC_NEW.map(k=>`<button class="tl" data-rt="${k}">捨身：${SAC[k]}</button>`).join("")}
      ${S.items.map((it,i)=>`<button class="tl" data-rt="item|${i}">丟下 ${esc(it)}</button>`).join("")}</div>`:""}`:"";
  const sks=ch.noSk?[]:boxList("act").map(x=>({v:x.n,t:`${x.n}（${x.sys}・${x.g}）MP -1${skUsed(x.n)?"・今天已用":""}`,off:S.mp<1||skUsed(x.n)}));   // v0.54：第 1 戰技能被關
  if(S.divine)S.divine.abs.forEach(a=>{const k=divKey(a.n);sks.push({v:k,t:`${a.n}（神兵「${S.divine.name}」・今天還能用 ${divLeft(a.n)} 次）`,off:divLeft(a.n)<=0})});
  S.items.forEach(n=>{const m=matOf(n);if(m&&m.skill){const k=`${m.skill.n}（${n}）`, weak=ch.foeLv&&gIdx(m.lv)<gIdx(ch.foeLv);sks.push({v:k,t:`${m.skill.n}（✦${n}・${m.lv}級）${skUsed(k)?"・今天已用":weak?`・等級低於對手(${ch.foeLv})：照樣有效，打完會壞、不能修`:""}`,off:skUsed(k)})}});
  const ones=oneShots(), itBox=ones.length?`<div class="sacbox"><label>用掉一件普通武器防具（多一層優勢，用完就沒了）</label><select id="itemsel"><option value="">不用</option>${ones.map(n=>`<option value="${esc(n)}"${ch.useItem===n?" selected":""}>${esc(n)}</option>`).join("")}</select></div>`:"";
  const abs=S.party.filter(p=>allyElig(p)&&allyAbOf(p)&&allyAbOf(p)!=="治療"), abBox=abs.length?`<div class="sacbox"><label>同伴幫忙（今天全隊還能用 ${Math.max(0,2-allyUses())} 次）</label><select id="allysel"><option value="">不用</option>${abs.map(p=>`<option value="${esc(p.n)}"${ch.allyAb===p.n?" selected":""}${allyUses()>=2?" disabled":""}>${esc(p.n)}：${allyAbOf(p)}${allyAbOf(p)==="增傷"?"（多一層優勢）":"（替你吃 HP 代價，自己負傷）"}</option>`).join("")}</select></div>`:"";
  const dos=(ch.war||ch.local)?[]:S.party.filter(allyElig), doBox=dos.length?`<div class="sacbox"><label>請同伴代打（吃今天 2 次裡的 1 次；他等級≥對手＝2 層優勢，否則 1 層；HP 代價由他吃）</label><select id="allydo"><option value="">不用</option>${dos.map(p=>`<option value="${esc(p.n)}"${ch.allyDo===p.n?" selected":""}${allyUses()>=2?" disabled":""}>${esc(p.n)}（${p.lv||"F"}級）</option>`).join("")}</select></div>`:"";
  const skBox=sks.length?`<div class="sacbox"><label>用哪個技能（多一層優勢，一次一個；自己的技能 MP -1，魔法物品的不用）</label><select id="skillsel"><option value="">不用技能</option>${sks.map(x=>`<option value="${esc(x.v)}"${ch.useSk===x.v?" selected":""}${x.off?" disabled":""}>${esc(ch.blind?"？？？":x.t)}</option>`).join("")}</select></div>`:"";
  return `<div class="check${war||raid?" war":""}">
    <h3>${raid?`${S.raid.admin?"殺死管理員":S.raid.dun?"S 級地城":S.raid.king?(S.raid.kind==="scout"?"斥候五連戰":"八王戰"):"討伐戰"} ${ch.raid.stage}/${ch.raid.of}・${esc(S.raid.name)}：`:war?`進化戰 ${ch.war.stage}/5・${esc(S.war.foe.name)}：`:ch.multi?`連戰 ${ch.multi.n}/${ch.multi.of}・${ch.multi.cls?"小頭目 ":""}${esc(ch.foe)}：`:"判定："}${esc(ch.what)}</h3>
    ${ch.multi?`<div class="note" style="margin-bottom:6px">${ch.multi.group?`對方有 ${ch.multi.group} 個，每贏一階段打倒或打跑一個。`:`帶職業的小頭目，打兩個階段。`}大成功＝直接打倒${ch.multi.group?"帶頭的，其餘潰散":"牠"}。失敗會挨一下，但還能繼續打。</div>`:""}
    ${ch.foe&&!ch.blind&&(foeElOf(ch)||(ch.foeTags||[]).length)?`<div class="note" style="margin-bottom:6px">${esc(ch.foe)}${foeElOf(ch)?`・屬性：${foeElOf(ch)}（${Object.keys(EL_COUNTER).find(k=>EL_COUNTER[k]===foeElOf(ch))}剋${foeElOf(ch)}）`:""}${(ch.foeTags||[]).length?`・特性：${ch.foeTags.join("、")}`:""}</div>`:""}
    ${lay?`<div class="lay">${lay}</div>`:""}
    <div class="need">付 <b>${ci.need}</b> 項成功・付 <b>${ci.big}</b> 項大成功${ci.need===0?"（不付也會成功）":""}<br><small>虛線框的通用代價一次只能選一項${ci.stalled?"；這場已經拖過一次，不能再拖":""}</small></div>
    <div class="costs">${ci.costs.map((c,i)=>`<label class="cost${c.g?" gen":""}"${c.off?' style="opacity:.45"':""}><input type="checkbox" data-c="${i}"${c.off?" disabled":""}><span>${ch.blind?"？？？":`${esc(c.t)}${c.g?"":effOf(c)}${c.off?`（${c.off}，不能付）`:""}`}</span></label>`).join("")}</div>
    ${ch.noSk?`<div class="note">亞當關掉了你的技能：這一戰只能用物品和神兵。</div>`:""}${ch.blind?`<div class="note">亞當遮住了一切：代價和技能都看不見，付了什麼下一戰才知道。</div>`:""}${ch.lvF?`<div class="note">亞當把你的等級改回了 F。</div>`:""}
    ${skBox}${tacHTML(ch)}${comboBox(ch)}${itBox}${abBox}${doBox}${warBox}${S.bless&&S.bless.worm?`<div class="sacbox"><label><input type="checkbox" id="wormb"> 紫蟲王的加護：你勾的第一項代價由他替你付（算數，但你不用付；只有一次）</label></div>`:""}
    ${ci.lvDiff>=2&&!war&&!raid?`<div class="note" style="color:var(--bad)">對手比你高 ${ci.lvDiff} 級：看起來打不贏。</div>`:""}
    <button class="paybtn" id="paybtn">付出 0 項：${tierOf(0,ci)}</button>${escOk(ch)?`<button class="tl" id="escbtn" style="margin-top:6px">逃跑粉 ×${escN()}</button>`:""}${ch.hunt?`<button class="tl" id="letgo" style="margin-top:6px">放過牠</button>`:""}
  </div>`;
}
const effOf=c=>{const x=[];if(c.ally)x.push(`${c.ally}【負傷】`);if(c.hp)x.push(`HP ${c.hp}${c.arm?`（裝備擋掉 ${-c.arm}）`:""}`);if(c.mp)x.push(`MP ${c.mp}`);if(c.time)x.push(`+${c.time} 小時`);if(c.tag)x.push(`【${c.tag}】`);if(c.item)x.push(`失去 ${c.item}`);
  return x.length&&!x.some(v=>c.t.includes(v))?`<small class="eff">${esc(x.join("・"))}</small>`:""};
function candsHTML(cs){
  return `<div class="check"><h3>《大賢者》：選一項吸收</h3>
    <div class="cands">${cs.map((p,j)=>{const s=S.skills.find(x=>x.n===p.n);
      const gv=S.party.map((a,k)=>allyCan(a,p)?`<button class="tl give" data-lp="${j}|${k}">給 ${esc(a.n)}${a.dir&&DIRS[a.dir].sys.test(p.sys)?"（對路）":""}</button>`:"").join("");
      return `<div><button class="opt" data-l="${j}" style="width:100%">${esc(p.n)}<span class="cs">${esc(p.sys)}・${s?"已經會了":`新技能 ${S.lv}`}</span></button>${gv?`<div class="gives">${gv}</div>`:""}</div>`}).join("")}
    <button class="tl" id="skip">都不要</button></div></div>`;
}
function storyHTML(){
  const L=S.log, n=L.length;
  let lastYou=-1; for(let i=n-1;i>=0;i--)if(L[i].who==="you"){lastYou=i;break}
  const html=L.map((e,idx)=>{
    if(e.who==="you"){
      const canUndo=!busy&&idx===lastYou&&(e.pre||(L[idx+1]&&L[idx+1].pre)||(idx===n-1&&S.err));
      return `<div class="youwrap"><div class="you${e.ooc?" ooc":""}">${esc(e.text)}</div>${canUndo?`<button class="undo" id="undo">撤回</button>`:""}</div>`;
    }
    const isLast=idx===n-1, a=e.alts[e.i], ai=e.kind==="turn"||e.kind==="resolve"||e.kind==="old"||e.kind==="war"||e.kind==="ooc";
    if(isLast&&EDIT&&ai) return `<div class="gm edit"><textarea id="edtext">${esc(a.text)}</textarea>
      <div class="gmtools"><button class="tl" id="edcancel">取消</button><button class="tl" id="edsave">儲存</button></div></div>`;
    const by=a.by?`<span class="by">由 ${esc(shortName(a.by))} 撰寫${a.fb?`・前面 ${a.fb} 個沒通`:""}${a.loose?"・沒照格式，選項從缺":""}</span>`:"";
    let tools=by?`<div class="gmtools">${by}</div>`:"";
    if(isLast&&!busy&&ai){
      const sw=e.alts.length>1?`<span class="sw"><button id="prv" aria-label="上一個版本">◀</button>${e.i+1}/${e.alts.length}<button id="nxt" aria-label="下一個版本">▶</button></span>`:"";
      tools=`<div class="gmtools">${by||`<span class="by"></span>`}${sw}${e.job?`<button class="tl" id="regen">重新回答</button>`:""}<button class="tl" id="edit">編輯</button></div>`;
    }
    const notes=(e.notes||[]).length?`<div class="notes">${paras(e.notes.join("\n"))}</div>`:"";
    return `<div class="gm ${e.kind==="sys"||e.kind==="devour"?"sysgm":""}${e.kind==="ooc"?" ooc":""}">${paras(a.text)}${notes}${tools}</div>`;
  }).join("");
  let tail="";
  if(busy) tail=`<div class="gm" id="live"><div class="wait">故事正在展開</div></div>`;
  else if(S.err) tail=`<div class="err">這回合沒寫出來：${esc(S.err.msg)}${S.err.raw?`<details style="margin-top:6px"><summary>看模型回了什麼</summary><div style="white-space:pre-wrap;font-size:11.5px;margin-top:4px">${esc(S.err.raw)}</div></details>`:""}<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="tl" id="retry">再試一次</button></div></div>`;
  else if(TOAST) tail=`<div class="err">${esc(TOAST)}</div>`;
  let bottom="";
  const ch=!busy&&!S.err&&pendingCheck(), cs=!busy&&!S.err&&pendingCands();
  const pf=!busy&&!S.err&&!S.dead&&pendingFoe();
  const idle=!busy&&!S.err&&!S.dead&&!ch&&!cs&&!pf&&!pendingSubs()&&!S.war&&!(S.evo&&S.evo.forced!=null);
  const bagFood=S.corpses.map((c,i)=>idle?(EA===i?`<button class="it food" data-ecp="${i}|private">私下吃 ${esc(c.name)}<small>+1 小時</small></button><button class="it food" data-ecp="${i}|public">當眾吃<small>${esc(witnesses(c).join("、"))}會看到</small></button>`:`<button class="it food" data-ec="${i}">吃 ${esc(c.name)}<small>${isFresh(c)?"新鮮":"不新鮮"}</small></button>`):`<span class="it food">${esc(c.name)}<small>${isFresh(c)?"新鮮":"不新鮮"}</small></span>`);
  const bagHv=idle?S.corpses.map((c,i)=>takeBtn(c,i)).filter(Boolean):[];   /* v0.75：屍體上的魔法原料 */   /* v0.68：拿掉「拆原料」；v0.71：做逃跑粉只放在「背包」頁（字太長佔空間） */
  const nm=it=>matOf(it)?`✦${esc(it)}`:esc(it), mc=it=>matOf(it)?" mat":"";
  const cnt=it=>{const n=S.items.filter(x=>x===it).length;return n>1?` ×${n}`:""};   /* v0.71：同名的東西合成一顆（逃跑粉 ×3） */
  const wn=it=>worn(it)?`<small>穿著</small>`:S.newLoot&&S.log.length-S.newLoot.at<=4&&S.newLoot.n.includes(it)?`<small>新</small>`:"";   /* v0.85：剛掉的東西標「新」 */
  const itAct=(it,i)=>itemBtns(it,i,"it act");   /* v0.83：點東西打開四格：裝／卸／吞／丟 */
  const bagItem=S.items.map((it,i)=>S.items.indexOf(it)!==i?"":idle&&POTION(it)?`<button class="it${mc(it)}" data-dp="${i}">喝 ${nm(it)}${cnt(it)}</button>`:idle?`<button class="it${mc(it)}${BI===i?" on":""}" data-bi="${i}">${nm(it)}${cnt(it)}${wn(it)}</button>${BI===i?itAct(it,i):""}`:`<span class="it${mc(it)}">${nm(it)}${cnt(it)}${wn(it)}</span>`).filter(Boolean);
  const bag=`<div class="bag"><span class="k">背包</span>${bagFood.length+bagItem.length?[...bagFood,...bagHv,...bagItem].join(""):`<span class="none">空的</span>`}</div>${idle&&(S.items.length||bagHv.length)?`<div class="bagnote">金色是食材，點一下就吃；藥水點一下就喝；其他東西點一下，出現「裝／卸／吞／丟」。✦ 是魔法原料或魔法物品，吞了能學技能。</div>`:""}`;
  if(S.dead) bottom=endHTML();
  else if(ch) bottom=checkHTML(ch)+`<div class="free" style="margin-top:10px">
        <textarea id="freein" rows="2" placeholder="描述怎麼打（可以組合技能、武器、地形），或改做別的事、說句話…"></textarea>
        <button class="send" id="sendbtn">送出</button></div>`;
  else if(cs) bottom=candsHTML(cs);
  else if(pf) bottom=`<div class="check"><h3>${esc(pf.name)}怎麼了？</h3><div class="note" style="margin-bottom:8px">判定成功了，但故事沒寫清楚${esc(pf.name)}的下場。照你讀到的選一個，程序才知道要不要留屍體、給存在值。</div>
      <div class="cands"><button class="opt" data-fate="dead">牠死了（留下屍體）</button><button class="opt" data-fate="fled">牠逃了或投降了（還活著）</button>${HUMANOID.test(pf.name)?`<button class="opt" data-fate="cap">打昏了，帶回巢穴當俘虜</button>`:""}<button class="opt" data-fate="up">牠還站著</button></div></div>`;
  else if(!busy&&!S.err&&pendingSubs()) bottom=`<div class="check"><h3>選擇進化方向</h3><div class="cands">${pendingSubs().map((x,j)=>`<button class="opt" data-sub="${j}"><b>${esc(x.name)}</b><span class="cs">${esc(x.essence)}</span><span class="cs">${esc(x.look)}</span></button>`).join("")}</div></div>`;
  else if(!busy&&!S.err&&S.party.some(p=>!p.named&&p.ready)){const can=S.party.map((p,k)=>[p,k]).filter(([p])=>!p.named&&p.ready);if(!can.some(([p,k])=>k===NE.k))NE.k=can[0][1];
    bottom=`<div class="check"><h3>命名進化</h3><div class="note">同伴的存在值湊滿了，可以進化：取個名字、選一個職業方向。進化後存在值歸零。</div>
      <div class="sacbox"><label>誰</label><select id="nek">${can.map(([p,k])=>`<option value="${k}"${k===NE.k?" selected":""}>${esc(p.n)}（${esc(p.kind)}）</option>`).join("")}</select>
      <label>新名字（不改就留空）</label><input id="nen" maxlength="10" value="${esc(NE.name)}" placeholder="${esc(S.party[NE.k].n)}" style="font:inherit;padding:7px;border:1px solid var(--line);border-radius:5px;background:var(--card);color:var(--ink)">
      <label>方向</label><select id="ned">${dirsFor(S.party[NE.k]).map(d=>`<option${d===NE.dir?" selected":""}>${d}</option>`).join("")}</select></div>
      <button class="paybtn" id="neok">命名</button><div style="text-align:right;margin-top:6px"><button class="tl" id="neno">這次不命名</button></div></div>`}
  else if(!busy&&!S.err&&S.raid&&S.raid.now&&!S.raid.on){const r=S.raid;
    bottom=`<div class="check war"><h3>${esc(r.name)}來了</h3><div class="note">${esc(r.size)}・${r.lv}級。在${esc(NEST())}迎戰，共 ${r.ofK||r.of||(r.army?5:3)} 個階段，同伴全部上場。<br>對你有利：${(r.king?kingAdv(r):raidAdv()).slice(0,3).map(esc).join("、")||"沒有"}<br>${r.king?(r.kind==="scout"?"擋不住也不會死，但會什麼都問不到。":"這是八王戰：輸了你會死。"):"輸了就是全滅。"}不想打，只能丟下一切逃走（存糧全失、人口剩一格、俘虜走散）。</div>
      ${r.king?helpSel(r.king):""}<button class="paybtn" id="raidgo">迎戰</button>
      <div class="padd" style="margin-top:8px"><select id="fleeto">${moveDests().map(n=>`<option>${esc(n)}</option>`).join("")}</select><button class="tl" id="raidflee">丟下巢穴逃走</button></div></div>`}
  else if(!busy&&!S.err&&S.raid&&S.raid.on&&!(S.log.at(-1).alts&&S.log.at(-1).alts[S.log.at(-1).i].check)) bottom=`<div class="check war"><h3>討伐戰還沒打完</h3><button class="paybtn" id="raidcont">繼續（第 ${Math.min(S.raid.of,S.raid.stage)}/${S.raid.of} 階段）</button></div>`;
  else if(!busy&&!S.err&&S.war) bottom=`<div class="check war"><h3>進化戰還沒打完</h3><button class="paybtn" id="warcont">繼續（第 ${Math.min(5,S.war.stage)}/5 階段）</button></div>`;
  else if(!busy&&!S.err&&S.evo&&S.evo.forced!=null){const f=S.evo.cands[S.evo.forced];
    bottom=`<div class="check war"><h3>${esc(f.name)}找上門了</h3><div class="note">${esc(f.kind)}・${f.lv}級。${esc(f.note)}<br>期限已過，躲不掉了。</div><button class="paybtn" data-war="${S.evo.forced}">迎戰</button></div>`}
  else if(!busy&&!S.err){
    const opts=S.opts.map((o,i)=>`<button class="opt" data-o="${i}">${esc(o)}</button>`).join("");
    const raidOk=S.stage!=="幼體"&&S.at!==NEST()&&S.world[S.at]&&/營地|巢穴|聚落|村|城鎮/.test(S.world[S.at].kind||"")&&stOf(S.at)<=-1&&!S.law;   // v0.47；v0.52 金龍王的律令之後不能突襲：敵對的聚落也能突襲（統治軌道）
    const menu=(S.stage==="幼體"?MENU_KID:raidOk?[...MENU_ADULT.slice(0,3),{k:"raid",t:"突襲・4h"},...MENU_ADULT.slice(3)]:MENU_ADULT).map(m=>`<button class="mb" data-mn="${m.k}">${m.k==="nest"&&!inNest()?`回巢穴・${pathHours(S.at,NEST())??"?"}h`:m.t}</button>`).join("");
    const left=S.evo?S.evo.due-nowH():0;
    const evoCard=S.evo?`<div class="check war evo"><h3>進化戰</h3><div class="note">存在值已滿，不會再增加。期限：${hStr(S.evo.due)}（還有 ${left} 小時）。逾期，其中一名會主動找上門。單挑，同伴不能插手；共 5 個階段。</div>
      ${S.evo.cands.map((f,i)=>`<div class="foe"><div><b>${esc(f.name)}</b><span>${esc(f.kind)}・${f.lv}級・${esc(f.where)}</span><div class="d">${esc(f.note)}${f.weak?`<br><b>弱點：</b>${esc(f.weak)}（多一層優勢）`:""}</div></div>${!f.weak&&S.party.some(allyElig)?`<button class="tl" data-wk="${i}"${allyUses()>=2?" disabled":""}>請同伴看弱點</button>`:""}<button class="tl" data-war="${i}">挑戰</button></div>`).join("")}</div>`:"";
    bottom=`${evoCard}${opts}
      ${S.stage==="幼體"?`<div class="note" style="margin:6px 0">你還是幼體：身體太弱，只能待在洞裡找吃的。現在出巢穴，會被疤臉或別的什麼打死。長成成體（連著吃到新鮮的肉、過幾天）才能出去。幼體沒有武器的時候，一打一連同級的對手也吃虧，要靠同伴或武器。</div>`:""}
      <div class="narr">敘述：${NARR_OPTS.map(([k,t])=>`<button class="tl${NARR===k?" on":""}" data-nr="${k}">${t}</button>`).join("")}</div>
      <div class="menu">${menu}<button class="mb" id="bagbtn">背包</button></div>
      ${TRAVEL?`<div class="exits"><div class="k">從${esc(S.at)}可以去：</div>${exitsOf(S.at).map(([n,h])=>`<button class="tl" data-go="${esc(n)}">${S.world[n].kind==="地區"?"":"📍"}${esc(n)}・${h}h</button>`).join("")}${hiddenOf(S.at).length?`<div class="note">這裡還有 ${hiddenOf(S.at).length} 個方向沒探索過。</div>`:""}</div>`:""}
      <div class="free">
        <textarea id="freein" rows="2" placeholder="或寫下你想做的事…（開頭打 ooc 可以問系統問題）"></textarea>
        <button class="send" id="sendbtn">送出</button>
      </div>`;
  }
  return `<div class="log" id="log">${html}${tail}</div><div class="choices">${!S.dead&&!busy?hintHTML():""}${S.dead?"":bag}${!S.dead&&!busy&&!ch?offerHTML()+adminHTML()+homeHTML()+nineHTML():""}${bottom}</div>`;
}
/* 背包的按鈕：喝藥、給藥、鍛造、裝備（v0.63：技能頁的背包以前沒有綁，喝不了、鍛造不了） */
function bindBag(){
  document.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>drinkPotion(+b.dataset.dp));
  document.querySelectorAll("[data-pn]").forEach(b=>b.onclick=()=>{const [i,n]=b.dataset.pn.split("|");potionNpc(+i,+n)});
  document.querySelectorAll("[data-pa]").forEach(b=>b.onclick=()=>{const [i,k]=b.dataset.pa.split("|");potionAlly(+i,+k)});
  if($("fgw"))$("fgw").onchange=e=>{FGW=e.target.value===""?-1:+e.target.value;render()};
  if($("fgm"))$("fgm").onchange=e=>{FGM=e.target.value===""?-1:+e.target.value;render()};
  if($("fgdo"))$("fgdo").onclick=()=>forge();
  document.querySelectorAll('[name="fgk"]').forEach(r=>r.onchange=()=>{FGK=r.value;render()});
  gearBind();
  document.querySelectorAll("[data-ei]").forEach(b=>b.onclick=()=>{const i=+b.dataset.ei;BI=-1;DI=-1;if(BAGOPEN)bagClose();TAB="story";eatItem(i)});   /* v0.83：背包頁也能吞噬，吃完回故事頁看結果 */
}
function bindStory(){
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
  document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>act(S.opts[+b.dataset.o]));
  document.querySelectorAll("[data-mn]").forEach(b=>b.onclick=()=>doMenu(b.dataset.mn));
  document.querySelectorAll("[data-nr]").forEach(b=>b.onclick=()=>{NARR=b.dataset.nr;ls.s("mowu_narr",NARR);render()});   /* v0.70：敘述完整／精簡／不用 */
  {const bb=$("bagbtn");if(bb)bb.onclick=bagOpen;}
  {const lv=$("letgo");if(lv)lv.onclick=letGo;}
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>doMenu("travel",b.dataset.go));
  document.querySelectorAll("[data-ec]").forEach(b=>b.onclick=()=>{const i=+b.dataset.ec, c=S.corpses[i];
    if(c&&isHumanoid(c)&&witnesses(c).length){EA=EA===i?-1:i;render();return} eatCorpse(i)});
  document.querySelectorAll("[data-ecp]").forEach(b=>b.onclick=()=>{const [i,h]=b.dataset.ecp.split("|");EA=-1;eatCorpse(+i,null,h)});
  bindBag(); hintBind();   /* v0.80：遊戲中的提示 */
  document.querySelectorAll("[data-as]").forEach(b=>b.onclick=()=>{const [k,j]=b.dataset.as.split("|").map(Number);if(ASD===k+":"+j){ASD="";abandonAllySk(k,j)}else{ASD=k+":"+j;render()}});
  document.querySelectorAll("[data-hv]").forEach(b=>b.onclick=()=>harvest(+b.dataset.hv));
  document.querySelectorAll("[data-bi]").forEach(b=>b.onclick=()=>{const i=+b.dataset.bi;BI=BI===i?-1:i;DI=-1;render()});   /* v0.83：點一下打開動作，再點一下收起 */
  document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>learn(+b.dataset.l));
  document.querySelectorAll("[data-lp]").forEach(b=>b.onclick=()=>{const [j,k]=b.dataset.lp.split("|").map(Number);learnFor(j,k)});
  document.querySelectorAll("[data-wk]").forEach(b=>b.onclick=()=>allyWeak(+b.dataset.wk));
  document.querySelectorAll("[data-war]").forEach(b=>b.onclick=()=>startWar(+b.dataset.war));
  document.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>pickSub(+b.dataset.sub));
  document.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{const [k,a]=b.dataset.rt.split("|");retreat(k,a==null?null:+a)});
  on("rtopen",()=>{RETREAT=!RETREAT;render()});
  on("warcont",()=>contWar());
  on("raidgo",()=>startRaid(($("khelp")||{}).value||""));
  on("raidflee",()=>moveNest($("fleeto").value,true));
  on("raidcont",()=>{const r=S.raid;if(!r||busy)return;const half=Math.floor(r.of/2)+1;doJob({kind:"raid",ctx:{stage:r.stage,end:r.fails>=half?"lose":(r.wins>=half||r.stage>r.of)?(r.wins>r.fails?"win":"lose"):null}},snap(),S.log.length)});
  {const k=$("nek");if(k){k.onchange=()=>{NE.k=+k.value;render()};$("nen").oninput=e=>NE.name=e.target.value;$("ned").onchange=e=>NE.dir=e.target.value;
    $("neok").onclick=()=>{nameEvolve(NE.k,$("nen").value.trim(),$("ned").value);NE={k:0,dir:"戰士",name:""}};$("neno").onclick=()=>{S.party.forEach(p=>{if(!p.named)p.ready=false});save();render()}}}
  on("skip",skipLearn);
  document.querySelectorAll("[data-fate]").forEach(b=>b.onclick=()=>foeFate(b.dataset.fate));
  const ta=$("freein");
  if(ta){ $("sendbtn").onclick=()=>{const v=ta.value;if(v.trim()){ta.value="";act(v,true,pendingCheck()||null)}};
    ta.onkeydown=e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();$("sendbtn").click()}}; }
  {const eb=$("escbtn");if(eb)eb.onclick=()=>escUse();}   /* v0.69 */
  const pb=$("paybtn");
  if(pb){
    const ch=pendingCheck(), ci=checkInfo(ch);
    const sel=()=>[...document.querySelectorAll("[data-c]")].filter(x=>x.checked).map(x=>+x.dataset.c);
    const ss=$("sacsel"), sac=()=>ss&&ss.value?ss.value:null;
    const sk=$("skillsel"); if(sk)sk.onchange=()=>{ch.useSk=sk.value||null;save();render()};
    tacBind();   /* v0.78 */
    const dsel=$("allydo"); if(dsel)dsel.onchange=()=>{ch.allyDo=dsel.value||null;save();render()};
    const asel=$("allysel"); if(asel)asel.onchange=()=>{ch.allyAb=asel.value||null;save();render()};
    const csel=$("combosel"); if(csel)csel.onchange=()=>{ch.combo=csel.value||null;save();render()};
    const isel=$("itemsel"); if(isel)isel.onchange=()=>{ch.useItem=isel.value||null;save();render()};
    const upd=()=>{const n=sel().length+(sac()?2:0);pb.textContent=`付出 ${n} 項：${tierOf(n,ci)}`;pb.dataset.t=tierOf(n,ci)};
    document.querySelectorAll("[data-c]").forEach(x=>x.onchange=()=>{
      if(x.checked&&ci.costs[+x.dataset.c].g)document.querySelectorAll("[data-c]").forEach(y=>{if(y!==x&&ci.costs[+y.dataset.c].g)y.checked=false});
      upd()}); if(ss)ss.onchange=upd;
    pb.onclick=()=>pay(sel(),sac(),!!($("wormb")&&$("wormb").checked));
  }
  {const rb=$("rbgo"); if(rb)rb.onclick=()=>rebornWith(RBP.slice(),{name:($("dvn")||{}).value||"",desc:($("dvd")||{}).value||"",abs:DVP.slice()})}
  document.querySelectorAll("[data-rbd]").forEach(b=>b.onclick=()=>{const n=b.dataset.rbd;DVN=($("dvn")||{}).value||DVN;DVD=($("dvd")||{}).value||DVD;DVP=DVP.includes(n)?DVP.filter(x=>x!==n):DVP.length<3?[...DVP,n]:DVP;render()});
  on("offok",()=>offerAccept()); on("offno",()=>offerReject()); on("endexp",()=>exp.onclick());
  [["admkill","確定動手？",adminKill],["admrule","確定？（這一局結束）",()=>adminFinal("rule")],["admnone","確定？（這一局結束）",()=>adminFinal("none")]].forEach(([id,t,f])=>{const b=$(id);if(b)b.onclick=()=>{if(b.dataset.ok!=="1"){b.dataset.ok="1";b.textContent=t;return}f()}});   // v0.54
  on("admgo",()=>adminMeet());
  on("dungo",dunEnter); {const ng=$("ninego");if(ng)ng.onclick=()=>{if(ng.dataset.ok!=="1"){ng.dataset.ok="1";ng.textContent="確定？（這一局結束）";return}nineEnd()}}   /* v0.60 */
  on("homego",()=>{HOMEQ=1;render()}); on("homeyes",()=>{HOMEQ++;render()}); on("homestay",homeStay);   // v0.55
  on("homego2",()=>homeLeave([...document.querySelectorAll("[data-hm]")].filter(x=>x.checked).map(x=>x.dataset.hm)));
  on("allopen",()=>allOpen(true)); on("allno",()=>allOpen(false)); on("admyes",()=>adminMeet("yes")); on("admno",()=>adminMeet("no")); on("admsv",()=>adminMeet("sv"));
  document.querySelectorAll("[data-cg]").forEach(b=>b.onclick=()=>contractGive(+b.dataset.cg));
  document.querySelectorAll("[data-rb]").forEach(b=>b.onclick=()=>{const n=b.dataset.rb;RBP=RBP.includes(n)?RBP.filter(x=>x!==n):RBP.length<3?[...RBP,n]:RBP;render()});
  on("retry",()=>retry()); on("regen",regen); on("undo",undo);
  on("prv",()=>flip(-1)); on("nxt",()=>flip(1));
  on("edit",()=>{EDIT=true;render()}); on("edcancel",()=>{EDIT=false;render()}); on("edsave",saveEdit);
  const lg=$("log"); if(lg&&lg.lastElementChild&&!EDIT) lg.lastElementChild.scrollIntoView({block:"start",behavior:"smooth"});
}
function skillHTML(){
  const row=s=>{const i=S.skills.indexOf(s), st=(s.box||"act")==="store";
    const used=!isUq(s)&&!st&&skUsed(s.n);
    return `<div class="sk"${used?` style="opacity:.45"`:""}><span class="n">${esc(s.n)}${s.past?"〔前世〕":""}${used?"（今天已用）":""}</span><span class="s">${esc(s.sys)}・${esc(fnOf(s))}</span><span class="lv">${esc(s.g||"")}</span>
      ${st?`<button class="tl" data-sw="${i}">${SWI.includes(i)?"取消換入":"換進可用"}</button>`:`<button class="tl" data-sx="${i}">${SWO.includes(i)?"取消換出":"換出到倉庫"}</button>`}
      ${s.past?"":`<button class="tl" data-sd="${i}">${SD===i?"確定放棄？":"放棄"}</button>`}</div>`};
  const mg=mergeGroups().map(g=>`<div class="note" style="margin:8px 0 4px"><b>${esc(g.fn)}類・${g.g}級</b>：有 ${g.list.length} 個${g.ok&&g.to?`，選 5 個併成 1 個 ${g.to} 級`:g.to?`，要進化到 ${g.to} 級才能併成 ${g.to} 級`:""}</div>
    ${g.ok&&g.to?`<div class="tags">${g.list.map(s=>{const i=S.skills.indexOf(s);return `<button class="tag ut" data-mg="${esc(g.k)}|${i}" style="${MGK===g.k&&MG.includes(i)?"outline:2px solid currentColor":""}">${esc(s.n)}</button>`}).join("")}</div>
    ${MGK===g.k&&MG.length===5?`<button class="paybtn" id="mgdo" style="margin-top:6px">整合這 5 個（4 小時）</button>`:`<div class="note">已選 ${MGK===g.k?MG.length:0}／5</div>`}`:""}`).join("");
  const mgBox=mg?`<div class="card"><h3>整合</h3>${mg}<div class="note" style="margin-top:6px">5 個同大類（戰鬥＝攻擊／防禦／威懾，機動＝感知／移動，生存＝恢復／生活／其他）、同等級的技能可以併成 1 個高一級的（最高只能比你高一級）。整合和換技能都要花 4 小時，這段時間可能出小麻煩。</div></div>`:"";
  const uq=S.skills.filter(isUq).map(s=>`<div class="sk"><span class="n">${esc(s.n)}</span><span class="uniq">UNIQUE</span></div>${s.note?`<div class="note" style="margin:-2px 0 6px">${esc(s.note)}</div>`:""}`).join("");
  const [ac,sc]=boxCap(S.lv), act=boxList("act"), sto=boxList("store");
  const over=sto.length>sc?`<div class="note" style="color:var(--bad,#c33);margin:6px 0">倉庫滿了（${sto.length}／${sc}）。請整合或放棄技能。</div>`:"";
  const sk=`${uq}<h4 style="margin:10px 0 4px">可用（${act.length}／${ac}）</h4>${act.map(row).join("")||`<div class="empty">還沒有。</div>`}
    <h4 style="margin:10px 0 4px">倉庫（${sto.length}／${sc}）</h4>${over}${sto.map(row).join("")||`<div class="empty">空的。</div>`}`;
  const swBar=SWI.length||SWO.length?`<div class="note" style="margin:8px 0">要整理：${SWI.length} 個換進可用、${SWO.length} 個換出。${swapOk()?"":"換完可用的數量會超過上限，請多勾幾個要換出的。"}</div>${swapOk()?`<button class="paybtn" id="swdo">確定整理（合計 4 小時）</button>`:""}`:`<div class="note" style="margin:6px 0">想換技能：在倉庫勾「換進可用」，在可用勾「換出到倉庫」，勾幾個都行，一次合計 4 小時。</div>`;
  return `<div class="card"><h3>技能</h3>${swBar}${sk}</div>${mgBox}
    <div class="card"><h3>狀態</h3>${S.tags.length?`<div class="tags">${S.tags.map((t,i)=>/幼體|飢餓|瀕死/.test(t)?`<span class="tag">${esc(t)}</span>`:`<button class="tag ut" data-ut="${i}">${esc(t)}${UT===i?"　再點一次拿掉":"　×"}</button>`).join("")}</div>`:`<div class="empty">沒有。</div>`}
      <div class="note" style="margin-top:6px">狀態在故事裡解決了就會自動拿掉；程序沒拿掉的，可以點兩下手動拿掉。</div>
      <div class="note" style="margin-top:8px">${hasTag("飢餓")?"正餓著。":`飽足還能撐 ${S.full} 小時。`}${S.stage}餓著的時候，每 ${hungerOf().every} 小時 HP -1。</div></div>
    ${bagCardHTML()}
    <div class="note">用技能：判定卡上選一個技能來用，攻擊、輔助、強化都一樣，用了就多一層優勢（少付一項）。一次一個，沒有組合技，不花 MP。<br>技能沒有 Lv，只有等級字母（學到時你的等級）。可用的位置滿了，新技能自動放進倉庫；已經會的技能不會再出現在吸收選單裡。只有新鮮的東西（死去 24 小時內的屍體、活捉的小生物、蛋、新鮮植物）能學到技能。同級保底 1 個，每高一級多 1 個，大成功再 +1。</div>
    <div class="note" style="margin-top:6px">恢復：醒著沒餓，每 3 小時 HP +1（有「再生」就 +再生等級）、MP +1。夜裡睡到天亮：沒餓 HP 回一半、MP 回滿，疲勞和小傷一起消掉；餓著 HP 不回、MP 回一半。白天小睡 3 小時：HP、MP 各回四分之一，消掉【疲憊】。吃東西 HP +1~2。</div>
    ${S.sub?`<div class="card" style="margin-top:12px"><h3>種族：${esc(S.sub.name)}</h3><div>${esc(S.sub.essence)}</div><div class="note">${esc(S.sub.look||"")}</div></div>`:""}`;
}
function track(k,label,list,v){
  const pips=list.map((_,i)=>`<span class="pip${i<v?" on":""}"></span>`).join("");
  return `<div class="trk"><span class="k">${label}</span><span class="v">${list[v-1]}</span><span class="pips" title="${TRACK_HINT[k]}">${pips}</span></div>`;
}
let ASD="";
let ALLYMSG=null;   /* v0.90：同伴能力（偵查、治療）的結果寫在按鈕下面，換分頁就清掉 */
function partyHTML(){
  const rows=S.party.map((p,k)=>`<div class="npc"><div class="h"><b>${p.mate?"💍":""}${esc(p.n)}${p.temp?"〔契約〕":""}</b><span>${esc(p.kind)}・${p.lv} 級${p.knack?`・本事：${esc(p.knack)}`:""}</span></div>
      <div class="d">${p.named?`職業：${esc(p.dir)}${allyAbOf(p)?`（能力：${allyAbOf(p)}）`:""}`:"還沒進化，沒有職業"}・存在值 ${p.xp||0}／${EVO_PTS}${gIdx(p.lv)>=gIdx(capLv(p))?(gIdx(p.lv)>=gIdx(capLv(p))&&gIdx(S.lv)>0?"（等級已到上限，主角進化後才能再升）":""):""}${!allyElig(p)&&gIdx(p.lv)<gIdx(allyLv())?"・<span style=\"color:var(--bad,#c33)\">等級太低，上不了戰場</span>":""}${allyElig(p)?"・在場減傷 −1":""}</div>
      ${allyAbOf(p)==="情報"&&allyElig(p)?`<div class="pbtn"><button class="tl" data-as2="${k}"${allyUses()>=2?" disabled":""}>${allyUses()>=2?"請他偵查（今天同伴能力用完了）":"請他偵查（找附近的新地點，不花時間）"}</button></div>`:""}
      ${allyAbOf(p)==="治療"&&allyElig(p)?`<div class="pbtn"><button class="tl" data-ah="${k}"${S.healDay===S.day||allyUses()>=2?" disabled":""}>${S.healDay===S.day?"請他治療你（今天治過了）":allyUses()>=2?"請他治療你（今天同伴能力用完了）":"請他治療你（HP +50%，一天一次）"}</button></div>`:""}
      ${ALLYMSG&&ALLYMSG.k===k?`<div class="note" style="margin:4px 0">→ ${esc(ALLYMSG.t)}</div>`:""}
      ${!allyArmed(p)?`<div class="d" style="color:var(--bad,#c33)">空著手：${p.with?"跟著你戰鬥時，判定會多一項劣勢（容易被圍毆）":"他出門跟你戰鬥時，判定會多一項劣勢"}。把武器（背包裡的白字武器或魔法武器）交給牠。</div>`:""}
      ${mateHTML(p,k)}
      <div class="d">${p.skills.length?p.skills.map((x,j)=>`${esc(x.n)}（${esc(x.g||p.lv)}級）<button class="tl" data-as="${k}|${j}">${ASD===k+":"+j?"確定忘掉？":"忘掉"}</button>`).join("　"):"還沒有技能"}${p.tags.length?`　【${p.tags.map(esc).join("】【")}】`:""}</div>
      ${p.note?`<div class="d" style="color:var(--mute)">${esc(p.note)}</div>`:""}
      <div class="pbtn"><button class="tl" data-pw="${k}">${p.with?"同行中 → 留在巢穴":"留在巢穴 → 帶在身邊"}</button><button class="tl" data-pq="${k}">${PQ===k?"確定讓牠離開？":"離隊"}</button><button class="tl" data-rn="${k}">改名</button></div>
      ${RN===k?`<div class="padd" style="margin-top:6px"><input id="rnv" maxlength="10" placeholder="新名字"><button class="tl" id="rnok">確定</button></div>`:""}
      <div class="d">拿著：${(p.hold||[]).length?(p.hold||[]).map((h,j)=>`${esc(h)} <button class="tl" data-hb="${k}|${j}">收回</button>`).join("　"):"空手"}${(p.hold||[]).length<3&&S.items.some(n=>!(matOf(n)&&matOf(n).skill))?` <select data-hg="${k}"><option value="">交給牠…</option>${S.items.filter(n=>!(matOf(n)&&matOf(n).skill)).map(n=>`<option>${esc(n)}</option>`).join("")}</select>`:""}</div>
      ${!p.with?`<div class="d">派工：<select data-job="${k}">${Object.entries(JOBS).map(([j,t])=>`<option value="${j}"${(p.job||"")===j?" selected":""}>${j||"不派工"}${j?`（${t}）`:""}</option>`).join("")}</select></div>`:""}
      ${allyLangs(p).length||p.langPts?`<div class="d">會說：${allyLangs(p).length?esc(allyLangs(p).join("、")):"只有哥布林語"}${p.langPts?`（跟你學語言 ${p.langPts}／${ALLY_LANG_PTS}）`:""}</div>`:""}
      ${p.alias&&p.alias.length?`<div class="d" style="color:var(--mute)">以前叫：${p.alias.map(esc).join("、")}</div>`:""}
      ${p.gear||S.items.some(n=>matOf(n)&&matOf(n).skill)?`<div class="d">裝備：<select data-eq="${k}"><option value="">（沒有）</option>${[...(p.gear?[p.gear]:[]),...S.items.filter(n=>matOf(n)&&matOf(n).skill)].map(n=>`<option value="${esc(n)}"${p.gear===n?" selected":""}>✦${esc(n)}（${esc((p.gear===n?p.gearMat:matOf(n)).skill.n)}）</option>`).join("")}</select></div>`:""}</div>`).join("");
  return `<div class="card"><h3>同伴</h3>${PNOTE?`<div class="err">${esc(PNOTE)}</div>`:""}${rows||`<div class="empty">還沒有同伴。</div>`}
    <div class="note" style="margin:8px 0 6px">最多兩名同行，其餘留在巢穴，可以派工（狩獵、採集、巡邏、醫療、情報、訓練），每天換日時生效；族人的分工在巢穴頁。同伴最多 3 個技能（命名過的 4 個），吃東西學到的技能可以給牠們；魔法物品可以給牠們裝備。受傷先【負傷】，再傷就【重傷】退出行動；睡一晚會好轉。<br>故事裡已經跟著你、程序卻沒記到的，可以在這裡補上：</div>
    <div class="padd"><input id="pn" maxlength="10" placeholder="名字"><input id="pk" maxlength="10" placeholder="本事（例如 偵查）"><button class="tl" id="padd">加入</button></div></div>`;
}
let PQ=-1;
function bindNest(){
  document.querySelectorAll("[data-cg]").forEach(b=>b.onclick=()=>contractGive(+b.dataset.cg));
  {const b=$("nup");if(b)b.onclick=upgradeNest}
  document.querySelectorAll("[data-as2]").forEach(b=>b.onclick=()=>allyScout(+b.dataset.as2));
  document.querySelectorAll("[data-ah]").forEach(b=>b.onclick=()=>allyHeal(+b.dataset.ah));
  document.querySelectorAll("[data-pf]").forEach(b=>b.onclick=()=>{const p=S.party[+b.dataset.pf];if(p){if(p.fac){p.fac=null;p.noFac=true}else p.noFac=false;save();render()}});
  document.querySelectorAll("[data-nd]").forEach(b=>b.onclick=()=>donateItem(+b.dataset.nd));
  document.querySelectorAll("[data-nf]").forEach(b=>b.onclick=()=>pickFac(+b.dataset.nf));
  {const b=$("mvok");if(b)b.onclick=()=>{const v=$("mvto").value;if(MV!==v){MV=v;render();return}moveNest(v,false)}}
  document.querySelectorAll("[data-pw]").forEach(b=>b.onclick=()=>{const p=S.party[+b.dataset.pw];
    if(!p.with&&S.party.filter(x=>x.with).length>=2){alertNote("同行最多兩名。");return}
    if(!p.with&&p.tags.includes("重傷")){alertNote(`${p.n}還在養傷。`);return}
    p.with=!p.with; if(p.with)p.job=""; save();render()});
  document.querySelectorAll("[data-hg]").forEach(sel=>sel.onchange=()=>{if(!sel.value)return;const n=[];equipAlly(S.party[+sel.dataset.hg].n,sel.value,false,n);S.log.push(sysEntry(n.join("\n")));save();render()});
  document.querySelectorAll("[data-hb]").forEach(b=>b.onclick=()=>{const [k,j]=b.dataset.hb.split("|").map(Number);const p=S.party[k];const it=p.hold[j];if(it==null)return;p.hold.splice(j,1);S.items.push(it);if(p.holdMat&&p.holdMat[it]){S.mat[it]=p.holdMat[it];delete p.holdMat[it]}save();render()});
  document.querySelectorAll("[data-job]").forEach(sel=>sel.onchange=()=>{S.party[+sel.dataset.job].job=sel.value;save();render()});
  document.querySelectorAll("[data-wk]").forEach(b=>b.onclick=()=>{const [j,d]=b.dataset.wk.split("|");workSet(j,+d)});
  document.querySelectorAll("[data-eq]").forEach(sel=>sel.onchange=()=>{const p=S.party[+sel.dataset.eq], v=sel.value;
    if(p.gear){S.items.push(p.gear);S.mat[p.gear]=p.gearMat;p.gear=null;p.gearMat=null}
    if(v){const i=S.items.indexOf(v);if(i>=0){S.items.splice(i,1);p.gear=v;p.gearMat=S.mat[v];delete S.mat[v]}}
    S.log.push(sysEntry(p.gear?`${p.n}裝備了 ✦${p.gear}，學會用「${p.gearMat.skill.n}」。`:`${p.n}卸下了裝備。`));save();render()});
  document.querySelectorAll("[data-rn]").forEach(b=>b.onclick=()=>{const k=+b.dataset.rn;RN=RN===k?-1:k;render()});
  {const ok=$("rnok");if(ok)ok.onclick=()=>{const v=$("rnv").value.trim();const p=S.party[RN];if(v&&p){const n=[];renameChar(p.n,v,n);S.log.push(sysEntry(n.join("\n")));save()}RN=-1;render()}}
  document.querySelectorAll("[data-pq]").forEach(b=>b.onclick=()=>{const k=+b.dataset.pq;if(PQ!==k){PQ=k;render();return}
    const p=S.party[k];S.party.splice(k,1);PQ=-1;const npc=S.npcs.find(x=>x.n===p.n);if(npc)npc.rel="疏遠";save();render()});
  document.querySelectorAll("[data-gn]").forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.gn.split("|");giveNest(k,+i)});
  document.querySelectorAll("[data-rp]").forEach(b=>b.onclick=()=>raidPrep(b.dataset.rp));
  document.querySelectorAll("[data-ec]").forEach(b=>b.onclick=()=>eatCaptive(b.dataset.ec));
  document.querySelectorAll("[data-dc]").forEach(b=>b.onclick=()=>duelCaptive(b.dataset.dc));
  document.querySelectorAll("[data-uc]").forEach(b=>b.onclick=()=>useContract(b.dataset.uc));
  document.querySelectorAll("[data-ng]").forEach(b=>b.onclick=()=>{const n=b.dataset.ng;if(NG!==n){NG=n;render();return}NG="";npcGone(n,"離開了",null);save();render()});
  const a=$("padd"); if(a)a.onclick=()=>{const n=$("pn").value.trim();if(!n)return;
    const npc=S.npcs.find(x=>x.n===n);recruit({name:n,kind:npc?"哥布林":"哥布林",knack:$("pk").value.trim(),note:""},null);save();render()};
}
let SD=-1, DI=-1, PNOTE="", UT=-1, NG="", BI=-1, CD=-1, TRAVEL=false, RN=-1, EA=-1, NE={k:0,dir:"戰士",name:""};
function alertNote(t){PNOTE=t;render();PNOTE=""}
function nestGiveHTML(){
  if(!inNest())return `<div class="note" style="margin-top:6px">回到${NEST()}才能把食物交給巢穴。</div>`;
  const cs=S.corpses.map((c,i)=>!c.evo&&shareOfCorpse(c)?`<button class="tl" data-gn="c|${i}">${esc(c.name)}（+${shareOfCorpse(c)}）</button>`:"").join("");
  const is=S.items.map((it,i)=>shareOfItem(it)?`<button class="tl" data-gn="i|${i}">${esc(it)}（+${shareOfItem(it)}）</button>`:"").join("");
  return cs||is?`<div style="margin-top:8px"><div class="k" style="font-size:12.5px;font-weight:800;margin-bottom:4px">交給巢穴</div><div class="gives" style="justify-content:flex-start">${cs}${is}</div></div>`:"";
}
function placesHTML(){return ""}
function mapHTML(){
  const h=here(), known=Object.entries(S.world).filter(([n,x])=>x.known&&n!==S.at);
  const ppl=n=>S.npcs.filter(y=>y.where===n&&!S.party.some(p=>p.n===y.n));
  const sl=n=>isSettle(n)?`<div class="d">對你：<b>${SREL[stOf(n)+2]}</b>${domOf(n)?`　統治：<b>${DOM[domOf(n)]}</b>`:""}${domOf(n)===2&&S.at===n?`<br><button class="tl" data-dom="sub|${esc(n)}">逼他們稱臣（4 小時）</button>${S.law?"":`<button class="tl" data-dom="raze|${esc(n)}">消滅他們（4 小時）</button>`}`:""}${stOf(n)>=2&&S.at===n&&!S.dead?`<br><button class="tl" data-bt="${esc(n)}">背叛他們（2 小時，關係變敵對）</button>`:""}${n==="人類城鎮"&&S.at===n?baptHTML():""}${S.world[n].grudge?`　記仇 ${S.world[n].grudge}`:""}${(S.world[n].deals||[]).length?`<br>約定：${S.world[n].deals.map(esc).join("；")}`:""}</div>`:"";
  const row=([n,x])=>`<div class="npc"><div class="h"><b>${x.kind==="地區"?"":"📍"}${esc(n)}</b><span>${esc(x.kind)}${x.kind!=="地區"&&x.region&&x.region!==n?`・屬於${esc(x.region)}`:""}・從這裡 ${pathHours(S.at,n)??"?"} 小時</span></div>
      ${x.note?`<div class="d">${esc(x.note)}</div>`:""}${sl(n)}${ppl(n).map(y=>`<div class="d">・${esc(y.n)}（${esc(y.role)}・${y.lv}級）對你：<b>${REL[relOf(y)+2]}</b></div>`).join("")}</div>`;
  return lairHTML()+dunHTML()+shopHTML()+tradeHTML()+`<div class="card"><h3>現在在：${esc(S.at)}</h3><div class="note">${esc(h.kind)}${h.note?`・${esc(h.note)}`:""}</div>${sl(S.at)}
      ${ppl(S.at).map(y=>`<div class="d">・${esc(y.n)}（${esc(y.role)}）對你：<b>${REL[relOf(y)+2]}</b></div>`).join("")}
      <div class="exits" style="margin-top:8px"><div class="k">出口</div>${exitsOf(S.at).map(([n,x])=>`<div class="row"><span>${esc(n)}</span><span>${x} 小時</span></div>`).join("")}
      ${hiddenOf(S.at).length?`<div class="note">還有 ${hiddenOf(S.at).length} 個方向沒探索過，按「探索」去找。</div>`:`<div class="note">這附近的路都走過了；再探索會發現新的冒險地點或地形。</div>`}</div>
      <div class="note" style="margin-top:6px">聚落對你：敵對 → 警戒 → 中立 → 交易 → 友好 → 同盟。中立以上、聽得懂他們的話，就能用上面的貨架以物易物；做滿 3 次生意會好一格。當眾吃他們的族人會被記仇。</div></div>
    <div class="card"><h3>已知的地點</h3>${(()=>{const ks=known.filter(([n,x])=>x.kind!=="地區");if(!ks.length)return `<div class="empty">還沒有。</div>`;
      const g={};ks.forEach(e=>{const r=e[1].region||"其他";(g[r]=g[r]||[]).push(e)});
      return Object.keys(g).map(r=>`<details${r===(h.region||"")||ks.length<=6?" open":""}><summary style="font-weight:800;margin:6px 0">${esc(r)}（${g[r].length}）</summary>${g[r].map(row).join("")}</details>`).join("")})()}</div>
    ${(S.sites||[]).some(x=>!x.found)?`<div class="card"><h3>？未探索的據點</h3><div class="note">黑顎模糊地提過這一帶有聚落、營地或巢穴，但他自己也沒去過，不知道裡面有什麼，可能友善，也可能敵對。在那個地區多探索幾次才找得到。</div>${SITE_REGIONS.filter(r=>S.sites.some(x=>!x.found&&x.region===r)).map(r=>`<div class="row"><span class="k">？ ${esc(r)}</span><span>${S.sites.filter(x=>!x.found&&x.region===r).length} 處・已探索 ${(S.expl||{})[r]||0} 次${S.world[r]&&S.world[r].known?"":"（地區還沒找到）"}</span></div>`).join("")}</div>`:""}
    ${S.npcs.some(x=>!x.where&&!S.party.some(p=>p.n===x.n))?`<div class="card"><h3>其他認識的人</h3>${S.npcs.filter(x=>!x.where&&!S.party.some(p=>p.n===x.n)).map(x=>`<div class="d">・${esc(x.n)}（${esc(x.role)}）住處不明</div>`).join("")}</div>`:""}
    <div class="card"><h3>已知的地區</h3>${known.filter(([n,x])=>x.kind==="地區").map(row).join("")}</div>
    <div class="card"><h3>自己加一個地點</h3><div class="note" style="margin-bottom:6px">接在「${esc(S.at)}」旁邊。</div>
      <div class="padd"><input id="mn" maxlength="12" placeholder="地名"><select id="mk"><option>冒險地點</option><option>地形</option><option>聚落</option><option>營地</option><option>巢穴</option></select><select id="mh"><option value="1">1h</option><option value="2">2h</option><option value="3">3h</option><option value="4">4h</option></select></div>
      <div class="padd" style="margin-top:6px"><input id="mt" maxlength="40" placeholder="一句話說明（可以不填）"><button class="tl" id="madd">加入</button></div></div>`;
}
function bindMap(){
  {const dg=$("dungo");if(dg)dg.onclick=dunEnter}
  document.querySelectorAll("[data-rd]").forEach(b=>b.onclick=()=>riddle(b.dataset.rd));   // v0.60 小丑王的謎語                  // v0.55：S 級地城
  document.querySelectorAll("[data-kf]").forEach(b=>b.onclick=()=>{const k=b.dataset.kf;if(KC!==k){KC=k;b.textContent="確定開戰？（八王戰：7 場，輸 4 場就死；可以捨身）";return}KC="";kingFight(k,($("khelp")||{}).value||"")});
  document.querySelectorAll("[data-kp]").forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.kp.split("|");if(KPC!==b.dataset.kp){KPC=b.dataset.kp;b.textContent="確定付出？（回不來）";return}KPC="";
    kingPay(k,id,($("kpw_"+id)||{}).value||"",($("kpr")||{}).value||"")});
  {const bp=$("bapt");if(bp)bp.onclick=()=>{if(bp.dataset.ok!=="1"){bp.dataset.ok="1";bp.textContent="確定受洗？（永久不能吃人類）";return}baptize()}}
  document.querySelectorAll("[data-bt]").forEach(b=>b.onclick=()=>{if(BTC!==b.dataset.bt){BTC=b.dataset.bt;b.textContent="確定背叛？（關係直接變敵對，回不來）";return}BTC="";betray(b.dataset.bt)});
  document.querySelectorAll("[data-ka]").forEach(b=>b.onclick=()=>{const [a,k]=b.dataset.ka.split("|");kingAct(a,k)});
  {const g=$("lichgo");if(g)g.onclick=()=>{if(LC!=="go"){LC="go";g.textContent="確定付出？（回不來）";return}LC="";const w=$("lichw").value,pay=$("lichp").value;
     kingAct("lich","lich",{king:$("lichk").value,pay,who:w.startsWith("item:")?null:w,item:w.startsWith("item:")?w.slice(5):null})}}
  {const f=$("lichfin");if(f)f.onclick=()=>{if(!LC){LC="fin";render();return}LC="";lichFinal()}}
  document.querySelectorAll("[data-dom]").forEach(b=>b.onclick=()=>{const [k,n]=b.dataset.dom.split("|");if(DOMC!==b.dataset.dom){DOMC=b.dataset.dom;b.textContent="確定？再按一次";return}DOMC="";domAct(k,n)});
  document.querySelectorAll("[data-tr]").forEach(c=>c.onchange=()=>{TRD.sel[c.dataset.tr]=c.checked;render()});
  shopBind();
  {const w=$("trw");if(w){w.oninput=e=>TRD.want=e.target.value;$("trok").onclick=()=>{TRD.want=w.value;doTrade()}}}
  const b=$("madd"); if(b)b.onclick=()=>{const n=$("mn").value.trim();if(!n)return;
    addNode({name:n,kind:$("mk").value,note:$("mt").value.trim()},S.at,+$("mh").value,null);save();render()};
}
/* 搬家目的地：已知的非聚落地點、營地（isSettle 把營地也算聚落，這裡要放行）、友好聚落（態度 ≥1）旁邊的「○○外圍營地」（搬過去時自動建立） */
const moveDests=()=>{
  const ks=Object.keys(S.world), nest=NEST();
  const base=ks.filter(k=>S.world[k].known&&k!==nest&&S.world[k].kind!=="廢棄的巢穴"&&S.world[k].kind!=="地區"&&(!isSettle(k)||S.world[k].kind==="營地"));
  const out=ks.filter(k=>S.world[k].known&&k!==nest&&isSettle(k)&&S.world[k].kind!=="營地"&&S.world[k].kind!=="巢穴"&&(S.world[k].st||0)>=0&&!k.endsWith("外圍營地")).map(k=>k+"外圍營地").filter(n=>n!==nest&&!ks.includes(n));
  const rg=ks.filter(k=>S.world[k].known&&S.world[k].kind==="地區"&&k!==nest).map(k=>k+"的新營地").filter(n=>n!==nest&&!ks.includes(n));
  return [...base,...out,...rg];
};
function heatHTML(){
  const k=heatLv(), r=S.raid, left=r?Math.max(0,Math.ceil((r.due-nowH())/24)):0;
  return `<div class="card"><h3>外面的眼光</h3>${track("heat","注目度",HEAT.map(h=>h.n),k+1)}
    <div class="note" style="margin-top:6px">巢穴變大、進化、殺人類或精靈矮人、當眾吃人、抓人回來，都會被注意。安分過日子，注目度會慢慢降。到「討伐」，人類會派討伐隊來；到「討伐軍」來的是上百人。</div>
    ${r?`<div class="err" style="margin-top:8px">${esc(r.name)}（${esc(r.size)}・${r.lv}級）正在路上：${r.now?"已經到了":r.seen?`大約 ${left} 天後到`:"不知道什麼時候會到（派人巡邏才看得到動向）"}。<br>對你有利：${raidAdv().slice(0,4).map(esc).join("、")||"沒有"}<br>對方組成：${raidComp(r).join("、")}（相剋：戰士壓斥候、斥候壓法師、法師壓戰士、祭司和工匠互剋；有對應職業的同伴多一層優勢）</div>
      ${!r.on?`<div class="padd" style="margin-top:6px;flex-wrap:wrap">${Object.keys(RAID_PREP).map(k=>`<button class="tl" data-rp="${k}"${(r.prep||[]).includes(k)?" disabled":""}>${(r.prep||[]).includes(k)?"✓ ":"備戰："}${k}（${RAID_PREP[k].txt}）</button>`).join("")}</div><div class="note">三樣都備齊，這場只要打一個階段。</div>`:""}`:""}
    <div style="margin-top:8px"><div class="k" style="font-size:12.5px;font-weight:800;margin-bottom:4px">搬家</div>
      <div class="note" style="margin-bottom:6px">整窩搬到已知的地點：路上要花時間、存糧丟一半、可能有幾隻不肯走；巢穴原本的地利沒了。討伐隊會撲空，注目度降回「風聲」。${(S.chap||1)<4?"（會進入第 4 章）":""}</div>
      <div class="padd"><select id="mvto">${moveDests().map(n=>`<option${MV===n?" selected":""}>${esc(n)}</option>`).join("")}</select><button class="tl" id="mvok">${MV?"確定搬家？":"搬過去"}</button></div></div></div>`;
}
/* v0.87：分工 */
function workHTML(){
  if(S.alone||!S.nest)return ""; workFix(); const n=S.nest, c=crewN(), idle=workIdle();
  const rows=JOB_LIST.map(j=>{const al=jobAllies(j), k=(n.work||{})[j]||0, f=JOB_FAC[j], hasF=jobFac(j);
    return `<div class="row"><span class="k">${j}</span><span>${j==="商隊"?`<span class="note">只能派同伴（要會別族的話）</span>`:S.chief?`<span class="wk"><button class="tl" data-wk="${j}|-1"${k>0?"":" disabled"}>－</button> 族人 <b>${k}</b> <button class="tl" data-wk="${j}|1"${idle>0?"":" disabled"}>＋</button></span>`:""}${al.length?`　同伴：${al.map(p=>esc(p.n)+(dirHit(p,j)?"★":"")).join("、")}`:""}${hasF?`　〔${f}〕加成`:""}<br><span class="note">${esc(JOBS[j])}</span></span></div>`}).join("");
  const tr=S.chief&&jobCrew("訓練")?`<div class="note">族人訓練：${Math.floor(n.trainPts||0)}／${CREW_EVO}（滿了有一隻進化成有名字的同伴；這個巢穴最多進化 ${n.pop} 隻，已經 ${n.evoN||0} 隻）</div>`:"";
  return `<div class="card"><h3>分工</h3>${S.chief?`<div class="note" style="margin-bottom:6px">能工作的族人 ${c} 隻（跟著人口），閒著 ${idle} 隻。同伴的工作在上面的同伴卡選；★＝職業對口，效果加倍。有工作的同伴存在值每天 +1（訓練 +2）。每天換日時結算。</div>`:`<div class="note" style="margin-bottom:6px">當上巢穴之主之前，族人不聽你的；留在巢穴的同伴可以在上面的同伴卡派工。</div>`}${rows}${tr}</div>`;
}
function nestHTML(){
  const n=S.nest;
  if(S.alone)return heatHTML()+`<div class="card"><h3>沒有巢穴</h3><div class="note">你為了小丑王丟下了巢穴、同伴和伴侶。現在只有你自己、你的裝備、你的技能。</div></div>`;
  return partyHTML()+heatHTML()+workHTML()+`<div class="card"><h3>${esc(n.name)}</h3>
      <div class="note" style="margin-bottom:8px">${esc(n.note)}</div>
      ${track("p","存糧",PROS,n.p)}${track("pop","人口",POP,n.pop)}${track("d","戰力",DEF,n.d)}
      <div class="row"><span class="k">巢穴裡</span><span>${esc(peopleLine())}</span></div>
      <div class="note">跟你出門的同伴不算在內。</div>
      <div class="tags">${n.tags.map(t=>`<span class="tag ${t.c||""}">〔${esc(t.t)}〕</span>`).join("")}</div>
      <div class="row" style="margin-top:8px"><span class="k">存糧</span><span><b>${n.food||0}</b> 份・每天吃 ${needOf()} 份・夠吃 ${daysOf()} 天${n.fed&&n.pop<POP.length?`・已經連續吃飽 ${Math.min(n.fed,FED_UP)}／${FED_UP} 天`:""}</span></div>
      <div class="note" style="margin-top:6px">交給巢穴的屍體：F 級 1 份、E 級 3 份、D 級 6 份；肉 1~2 份。每天吃掉「人口格數」份，俘虜和約定留下的人每人再 1 份。存糧吃光，人口掉一格；連續吃飽 7 天，人口漲一格。夠吃 3 天以上，〔需求（食物）〕自動拿掉。人口、戰力和其他標籤照故事裡發生的事變動。</div>
      ${nestGiveHTML()}
      ${nestLvHTML()}
    </div>
    <div class="card"><h3>周圍的勢力</h3>${Object.entries(S.factions).map(([k,f])=>`<div class="row"><span class="k">${esc(k)}</span><span>${f.n>0?`約 ${f.n} / ${f.max}`:"已經被打散"}</span></div>`).join("")}
      <div class="note" style="margin-top:6px">打倒一隻少一隻。打散了就不會再遇到，相關的巢穴禍患也會拿掉。</div></div>
    ${placesHTML()}
    <div class="card"><h3>巢穴裡的人</h3>
      ${S.npcs.filter(x=>!S.party.some(p=>p.n===x.n)&&x.where===NEST()).map(x=>`<div class="npc"><div class="h"><b>${esc(x.n)}${x.captive?"　〔俘虜〕":x.contract?"　〔約定〕":""}</b><span>${esc(x.role)}・${x.lv} 級</span></div>
        <div class="d">${esc(x.face)}　·　對你：<b>${REL[relOf(x)+2]}</b> <span class="pips">${REL.map((_,i)=>`<span class="pip${i<=relOf(x)+2?" on":""}${i>(x.cap==null?3:x.cap)+2?" off":""}"></span>`).join("")}</span>${x.foe?"　（對手）":""}</div>
        ${x.captive?`<div class="pbtn"><button class="tl" data-ec="${esc(x.n)}">吃掉</button><button class="tl" data-dc="${esc(x.n)}">讓同伴單挑</button><button class="tl" data-uc="${esc(x.n)}"${beastNpc(x)&&relOf(x)<1?" disabled":""}>${beastNpc(x)?"馴服":"收為己用"}</button></div>${beastNpc(x)&&relOf(x)<1?`<div class="note">巢穴有存糧，每天餵牠就會親近一級；到「服從」就能馴服。</div>`:""}`:""}
        <div class="pbtn"><button class="tl" data-ng="${esc(x.n)}">${NG===x.n?"確定他已經不在了？":"他已經不在了"}</button></div></div>`).join("")}
      ${S.gone.length?`<div class="note" style="margin-top:8px">不在的人：${S.gone.map(x=>`${esc(x.n)}（${esc(x.why)}）`).join("、")}</div>`:""}
    </div>`;
}
function recordHTML(){
  return endBookHTML()+endRoomHTML()+kingsHTML()+blessHTML()+`<div class="card"><h3>吞噬圖鑑</h3>${S.eaten.length?S.eaten.map(e=>`<div class="row"><span class="k">第${e.day}天</span><span>${esc(e.what)}${e.got?"　→ "+esc(e.got):""}</span></div>`).join(""):`<div class="empty">還沒有紀錄。</div>`}</div>
    <div class="card"><h3>語言</h3><div>${esc((S.langs||["哥布林語"]).join("、"))}</div><div class="empty">吃下那一族的新鮮屍體可以學會他們的語言。</div></div>
    <div class="card"><h3>稱號</h3>${S.titles.length?S.titles.map(t=>`<div>${esc(t)}</div>`).join(""):`<div class="empty">還沒有。</div>`}</div>`;
}


/* ═════════ 新手教學（v0.35；v0.89 整份重排、可收合，參考孤獨篇）：右上角「？」，第一次進遊戲會自動開一次 ═════════ */
const GUIDE=[
 ["你是誰、一開始怎麼辦",`<p>你轉生成一隻<b>哥布林幼體</b>，會〈吞噬〉：吃下<b>新鮮</b>的肉（死去一天內的屍體），就能學到技能。</p>
<ul><li>幼體太弱，<b>只能待在洞裡</b>找吃的；現在出巢穴會被打死。</li>
<li>吃到 3 次新鮮的肉就長成<b>成體</b>，之後才能出去狩獵、探索、採集。</li>
<li>幼體沒武器時，一對一連同級的對手都吃虧，要靠同伴或武器。</li></ul>
<p>上面一排分頁：<b>故事</b>（玩的地方）、<b>技能</b>（技能、裝備欄、背包）、<b>同伴・巢穴</b>、<b>地點</b>、<b>履歷</b>（結局簿、八王檔案）。</p>`],
 ["每回合怎麼玩：判定卡",`<p>點選項，或在下面打字說你要做什麼。遇到危險會出<b>判定卡</b>：</p>
<ul><li><b>優勢</b>（用技能、魔法武器、對方弱點、相剋）越多，要付的代價越少；<b>劣勢</b>（對方更強、空手、受傷）越多，要付越多。</li>
<li>代價自己選：HP、MP、時間、物品……付夠了就成功，多付一項是<b>大成功</b>。</li>
<li>同伴不算優勢，他們在場是幫你減傷（見「同伴」）。</li>
<li>技能、魔法物品附帶的技能<b>一天各用一次</b>，午夜恢復。</li></ul>
<p>判定卡上的按鈕：</p>
<ul><li><b>逃跑粉</b>：撒了直接脫身，不付代價（見「逃跑粉」）。</li>
<li><b>放過牠</b>：狩獵時不想打，就走開。</li>
<li>也可以在下面<b>打字描述怎麼打</b>，多拿幾層優勢（見「打字組合」）。</li></ul>`],
 ["吃屍體、技能、整合",`<p>吃下新鮮屍體，會列出幾個可能學到的技能，自己挑一個（也可以給同伴）。</p>
<ul><li>技能只有等級字母（F～S），分<b>可用</b>和<b>倉庫</b>。F 級可用 6 個、倉庫 15 個；等級越高放得越多。</li>
<li>倉庫快滿時：5 個<b>同大類（戰鬥／機動／生存）、同等級</b>的技能可以<b>整合</b>成 1 個高一級的（4 小時），最高到「你的等級＋1」。也可以放棄。</li>
<li>技能不會自己升級，只有整合能越級。</li></ul>`],
 ["變強：存在值與進化戰",`<p>打倒<b>跟你同級或比你強</b>的對手會加<b>存在值</b>（強越多加越多；比你弱的不加）。存在值上限：F 10、E 20、D 40……</p>
<ul><li>存在值滿了，《大賢者》會列出幾個<b>進化戰</b>的候選對手，限兩天內去挑一個；逾期其中一個會自己找上門。</li>
<li>進化戰是五個階段的單挑，贏了你升一級：HP、MP 上限變高，技能位置變多。</li>
<li>存在值滿了就不會再加，先去打進化戰。</li></ul>`],
 ["打倒之後掉什麼（不用自己拆）",`<p>打倒對手會<b>自動掉東西</b>（成功 1 件、大成功 2 件），不用自己剝皮、拆原料：</p>
<ul><li><b>野獸</b>：部位（灰狼皮、灰狼牙、灰狼骨……）或草藥膏，<b>直接進背包</b>，背包列標「新」。</li>
<li>有一半機會多一樣 <b>✦魔法原料</b>（例如 ✦灰狼的毛皮）：它<b>留在屍體旁</b>，按「拿」才進背包。<b>拿了，這具屍體就學不到技能</b>；不拿直接吃，原料跟著吞下去，照樣學技能。二選一。</li>
<li><b>類人</b>：裝備、藥水，或 ✦魔法原料。</li>
<li>野獸沒有魔核。老鼠、蟲子、小鳥、蛋這類小東西，還有 F 級的小動物（狼、熊、豬、蛇、蜥、蛛以外），不掉東西。</li></ul>`],
 ["背包：裝／卸／吞／丟",`<p>故事頁下面的背包列：<b>金色是屍體</b>，點一下就吃；<b>藥水</b>點一下就喝（不花時間）。<b>其他東西點一下，後面出現四格</b>，再點一下收起：</p>
<ul><li><b>裝</b>：穿上（換下同一欄原本的）。程式認不出要穿哪裡的，按「裝」自己選欄位。</li>
<li><b>卸</b>：脫下來，放回背包。</li>
<li><b>吞</b>：吃掉。✦ 的東西吃了能學技能；其他只是硬吞。</li>
<li><b>丟</b>：按兩下才丟。</li></ul>
<p>選單的「背包」和技能頁的背包也都有這四格，還能做裝備、鍛造。穿著的標「穿著」，剛掉的標「新」。</p>
<p>紅藥水回 HP、藍藥水回 MP、紫藥水兩者、草藥膏回 HP 25%。也能餵給受傷的同伴，或送給 NPC、想收服的魔物增加好感。</p>`],
 ["做裝備與鍛造",`<p><b>做裝備</b>（背包）：先選材料，再從下拉選做成什麼。2 小時；巢穴有鍛冶台或有工匠 1 小時。</p>
<ul><li>皮毛：甲、背心、披風、帽、頭巾、靴、綁腿、盾、護腕、鞭、投石索。</li>
<li>角、牙、骨：匕首、短刀、長刀、劍、矛、標槍、斧、錘、棒、爪刃、弓、頭盔、盾、項鍊、戒指。</li>
<li>石頭、木頭：刀、斧、錘、矛、棍、弓、杖、盾。</li>
<li>✦魔法原料做出來是魔法裝備。</li></ul>
<p><b>鍛造</b>（背包）：白字裝備（武器、防具、帽子、鞋子、項鍊、戒指）＋ ✦魔法原料 → 魔法物品，<b>附帶技能或效果二選一</b>，鍛造前就看得到。效果照原料那隻魔物抽（屬性紋、避某屬性、剋某類、擋災、一閃、輕身、尋路……），穿著才生效。有工匠比較快。</p>
<ul><li>物品等級比對手低：戰鬥效果不生效；自己在判定卡選了用照樣有效，但打完會壞、不能修。</li>
<li>白字武器、防具也能「用掉一件」換一層優勢。</li></ul>`],
 ["裝備欄與相剋",`<p><b>裝備欄</b>在技能頁：頭、項鍊、戒指、武器、副手、衣服、鞋子。拿到時欄位空著會自動穿上，其他用「裝／卸」換。</p>
<ul><li>盾、衣服各減傷 20%，頭 10%。</li>
<li>逃跑時鞋子、盾各多一層優勢。</li>
<li>盾只能配單手近戰武器。種族神兵要穿上才生效。</li></ul>
<p><b>相剋</b>：水剋火、火剋木、木剋土、土剋風、風剋水，光暗互剋。用的技能剋對手的屬性、或穿著剋它的「紋」，多一層優勢。判定卡會寫對手的屬性和特性（敏捷、飛行、硬甲……）。</p>`],
 ["打字組合（大賢者）",`<p>判定卡出現時，在下面打字描述怎麼打，例如「用火吐息點燃草叢困住牠，再用鐵爪撕開」。</p>
<ul><li>大賢者把它拆成步驟，<b>每個成立的步驟多一層優勢</b>。</li>
<li>用到的技能各扣一次和 MP 1（魔法物品附帶的不扣 MP）。</li>
<li>對手的特性會讓某些步驟不成立：太快的要先困住、飛的地形困不住、硬殼光用割的沒用……</li>
<li>拆錯了按「更正」改，或「撤回」。</li>
<li>不是在出手（談判、逃跑）的話，打的字會改寫局面。</li></ul>`],
 ["逃跑粉",`<p>醒來時身上有 3 包「管理員的恩惠」。</p>
<ul><li>一般遭遇的判定卡上按「<b>逃跑粉</b>」，直接脫身、不付代價。</li>
<li>關鍵戰（進化戰、討伐戰、八王戰、地城）不能用。</li>
<li>對手比你強很多、看起來打不贏，就撒。</li>
<li>用完要自己做。怎麼做？吞一包研究看看。</li></ul>`],
 ["敘述、提示和畫面上的按鈕",`<p><b>敘述：完整／精簡／不用</b>（故事頁選單上面）：</p>
<ul><li><b>精簡</b>（預設）：移動、回巢穴、採集、探索、狩獵由程式直接結算，AI 只補一兩句。</li>
<li><b>不用</b>：只有程式的一行，最快；下次叫 AI 時它會帶過。</li>
<li><b>完整</b>：每一步都讓 AI 寫。</li>
<li>判定結果、自己打字、關鍵戰一律完整。</li></ul>
<p><b>小提示</b>：遇到新狀況時，選項上面會跳一次 💡。按「知道了」收起，按「不要再提示」全部關掉。</p>
<p>移動途中偶爾會出事。右下角 ↑ 回頁首、↓ 跳到最新。</p>`],
 ["同伴",`<p>對你「追隨」的角色會成為同伴，<b>最多兩名同行</b>，其他留在巢穴工作（見「分工」）。</p>
<ul><li>同伴不算優勢，改成<b>在場減傷</b>：等級夠的同伴在場，你受到的傷害 −1（兩個 −2）；太弱的上不了戰場。</li>
<li><b>同行的同伴空手，判定多一項劣勢</b>：在「同伴・巢穴」頁把武器交給他。</li>
<li><b>動物同伴</b>（狼、熊、蛇……不是類人的都算）：有牙有爪，不算空手；不會說話，學不了語言、跑不了商隊；進化只能選戰士或斥候。</li>
<li>同伴有技能（F～A，最多 5 個），可以讓他忘掉一個。</li>
<li>能力一天全隊 2 次：判定卡上選<b>代打</b>（他吃 HP 代價）、戰士替你擋代價、法師增傷；在「同伴・巢穴」頁請祭司治療你、請斥候<b>偵查</b>（找這裡和隔壁還沒去過的地點、據點，不花時間；結果寫在按鈕下面）。進化戰前可以請同伴看對手弱點。</li></ul>
<p><b>同伴成長</b>：跟你出門協助一次存在值 +2；留在巢穴做工作每天 +1（訓練 +2）。滿 20 進化：第一次取名、選職業（戰士、斥候、法師、祭司、工匠），之後等級 +1。同伴最高是你的等級 −1。</p>`],
 ["巢穴",`<ul><li>存糧每天吃「人口格數」份，吃光人口會掉；連續吃飽 7 天，人口漲一格（會有同類聚過來）。</li>
<li>巢穴頁的「巢穴裡」寫著有名字的幾位、沒名字的族人幾隻、俘虜幾個。人口：離散 2 隻、衰退 4 隻、穩定 6 隻、成長 8 隻、興盛 10 隻（沒名字的）。人口只是巢穴的底子，有名字的才是主角身邊的人。</li>
<li>當上巢穴之主後巢穴有等級（E 起）。把用不到的東西<b>捐給巢穴</b>換物資點數，點數夠了升級。</li>
<li>每次升級會引來一次討伐，並從 3 個隨機設施選 1 個：農田、獵場、鍛冶台、宿舍、陷阱、治療所、哨塔、訓練場。</li>
<li>大部分設施是某份工作的<b>加成</b>，要有人做那份工作才有效；鍛冶台、宿舍自己會動。</li>
<li>人多的巢穴，你狩獵成功會多一份獵物直接進存糧。</li></ul>`],
 ["分工：底下的人做什麼",`<p>當上巢穴之主後，族人聽你的。在「同伴・巢穴」頁的<b>分工</b>，用 ＋／－ 把族人分到六份工作（第七份「商隊」只能派同伴）（能工作的族人跟著人口變多）。留在巢穴的同伴也能選工作，職業對口（★）效果加倍。每天換日結算，寫成一行「巢穴分工：……」。</p>
<ul><li><b>狩獵</b>：帶回存糧，偶爾拖回一具新鮮屍體，你不用親自跑也能吃新物種。〔獵場〕多一半。</li>
<li><b>採集</b>：樹枝、石片、草藥膏、苦草、獸骨，做裝備用得到。〔農田〕多帶一樣、每天多收存糧。</li>
<li><b>巡邏</b>：討伐的動向先知道、俘虜不會逃；兩個以上在巡邏，討伐戰多一層優勢。〔陷阱〕再多一層。</li>
<li><b>醫療</b>：受傷的同伴兩天好一級；你在巢穴睡覺多回 HP。〔治療所〕每天好一級。</li>
<li><b>情報</b>：審問俘虜、打聽沒去過的據點、打聽八王檔案；注目度漲得慢一點。〔哨塔〕情報加倍，討伐戰前兩個階段多一層優勢。</li>
<li><b>商隊</b>（只能派同伴）：會那裡語言的同伴帶 2 份存糧去中立以上的聚落換貨，1 人約 2 天一趟（工匠每天）；態度越好越換得到魔法物品，也算做生意。存糧要夠吃才出門。</li>
<li><b>訓練</b>：同伴存在值每天 +2，還會跟你學你會的語言。族人練久了，會有一隻<b>進化成有名字的同伴</b>（自動取名、會通知你）；哥布林本來是雜兵，所以不快，數量也有上限。〔訓練場〕1.5 倍。</li></ul>
<p>去訓練、情報的族人就不打獵：存糧不夠，人口會掉，能工作的族人也跟著少。</p>`],
 ["注目度、討伐戰、俘虜",`<p>殺人類、當眾吃人、抓人、進化、巢穴變大，都會讓人類注意到你：風聲 → 偵察 → 討伐隊 → 討伐軍。有人<b>巡邏</b>就會提早知道他們什麼時候來、來多少。</p>
<ul><li>討伐戰在巢穴迎戰，守不住巢穴就完了（可以撤回）。搬家可以讓討伐撲空，但新巢穴從 F 級重來。</li>
<li>討伐隊的組成寫在「外面的眼光」。有對應職業的同伴（戰士壓斥候、斥候壓法師、法師壓戰士、祭司和工匠互剋）多一層優勢。</li>
<li>回巢穴<b>備戰</b>（設陷阱、埋伏、備戰），每樣多一層優勢，三樣都做完這場只打一個階段。</li>
<li>贏得不漂亮只是逼退，幾天後會帶更多人回來。漂亮贏了會抓到<b>俘虜</b>：吃掉、讓同伴單挑練手、或收為己用。<b>動物</b>（狼崽之類）的俘虜，巢穴有存糧就每天餵牠、親近一級，到「服從」按「馴服」直接成為同伴。</li>
<li>每 30 天（第 25 天起預告）有一次大討伐。全滅時可以帶 1 個技能轉生。</li></ul>
<p><b>關鍵戰</b>（進化戰、討伐戰、八王戰、地城、殺管理員）至少要付一項代價。撐不住可以<b>捨身</b>：選一處留下永久的傷——眼睛（探索時間加倍）、單手（不能用雙手武器和盾）、腿（移動時間加倍）、身體（HP 上限 −20%）、心靈（MP 上限 −20%），或失去一個技能。獨角獸王的加護可以治好一處。</p>`],
 ["據點、突襲、統治",`<p>附近有聚落、營地、巢穴，每局隨機藏在不同地區（矮人、精靈、半身人、人類、獸人……友善敵對都有）。</p>
<ul><li>「地點」頁的「？未探索的據點」列出每個地區還有幾處。<b>在那個地區多按幾次「探索」</b>才找得到（附近 2～4 次、遠的 3～6 次）。同行的斥候同伴「偵查」一次等於幫你探索 2 次。</li>
<li>找到敵對的營地或巢穴，走過去會多一個<b>突襲</b>：成功直接搶到魔法物品，也讓那個勢力少一個人。</li>
<li><b>統治</b>：突襲成功讓他們「威懾」→「壓制」；壓制後到那個地點，可以逼他們稱臣（每天上貢 2 份存糧）或消滅他們。</li>
<li>有人提出交換條件時會出「<b>契約提議</b>」：同意了他暫時跟你走，條件完成後回去。</li></ul>
<p><b>交易（貨架）</b>：人在聚落、聽得懂他們的話、他們對你中立以上，「地點」頁就有貨架。以物易物、不找零：</p>
<ul><li>先勾背包裡要拿出去的東西，再按想要的那樣「換」。白字、部位、藥 1 點；魔法物品 F1・E2・D3・C4・B5・A6・S10。</li>
<li>價錢跟著態度：中立 ×2、交易 ×1.5、友好原價、同盟打 75 折；警戒、敵對不跟你換。工匠同伴在旁邊多算一格。</li>
<li>貨架有白字、藥、一件魔法物品、一件 ★特製品（高你一級，技能和效果都有，比較貴），7 天換一次貨。</li>
<li>做滿 3 次生意，他們對你好一格（最多到友好）。</li></ul>`],
 ["語言",`<p>不會的<b>語言</b>聽不懂，也沒辦法交易、招募（哥布林語是母語）。學法有兩種，選哪種隨你：</p>
<ul><li><b>吃</b>：吃下新鮮的那一族（精靈、人類、矮人、諾姆、野豬人、狗頭人……），馬上學會。被人看到吃人，人類會更注意你。</li>
<li><b>抓回來學</b>：巢穴關著那一族的俘虜（或答應留下的人），有人做<b>情報</b>的工作，就會慢慢學會（2 個族人約 6 天，有哨塔更快）。</li>
<li>你會的語言，留在巢穴做<b>訓練</b>的同伴會跟你學（約 3 天一種）。會別族語言的同伴可以派去「商隊」。</li></ul>`],
 ["結局簿與轉生",`<p><b>履歷</b>頁最上面是<b>結局簿</b>：每個結局的條件都寫在那裡，達成就解鎖，<b>好幾個可以同時解鎖</b>。</p>
<ul><li>退休類的結局解鎖後，可以在那裡退休結束這一局，也可以繼續玩。「平凡的一生」不用條件，玩膩了隨時都能按「退休」。</li>
<li>結局簿跨局保存，也會抄進存檔：換裝置匯出再匯入，結局簿一起過去。</li>
<li>死了（或退休）可以<b>轉生</b>：二周目從成體開始、所有地區一開始就知道，最多帶 <b>3 個技能</b>（標〔前世〕，不能整合、不會消失）。等級不帶。</li></ul>`],
 ["神兵、伴侶",`<p><b>神兵</b>：轉生時可以把前世的 3 個技能鑄成一把神兵（自己取名），每項能力一天 3 次、永遠不會壞。</p>
<p><b>伴侶</b>（💍）：類人的同伴對你「追隨」、你在故事裡解開他的心結、雙方自願，就成為伴侶。</p>
<ul><li>多一個心結技、一個種族技（最多 7 個技能），等級上限和你一樣。</li>
<li>跟你同行時存在值和你拿一樣多。</li>
<li>同行時判定卡可以用<b>合體技</b>（多兩層優勢，每位一天一次，進化戰不行）。</li>
<li>伴侶 7 位以上、巢穴人口興盛＝哥布林家族。</li></ul>`],
 ["八王與管理員",`<p>巢穴到 A 級、或你到 B 級，第 6～8 章一起打開：八王（D&D 的八個陣營，你是絕對中立的第九王）聞到你了。</p>
<ul><li><b>履歷</b>頁有<b>八王檔案</b>，每位六欄，可以「打聽」（8 小時，有斥候 4 小時）一欄一欄揭開。</li>
<li>只有最弱的那位會主動找上門，其他要你去他的領域：開戰（八王戰，7 場輸 4 場就死）、付代價、潛進去偷、或約好互不侵犯。打倒的王留下屍體，可以吞噬。</li>
<li>八王戰在他的領域裡打：前半場多兩條劣勢、後半場多一條。</li>
<li><b>代價</b>：每位王三種（檔案的「他想要什麼」），每種只能付一次、付了回不來；每付一種，換一樣：他的通信記錄、加護、或檔案全開。</li>
<li><b>結盟</b>：要先殺掉另一位王（他會說是誰）。結盟的王可以來幫你打一場八王戰。</li>
<li><b>精靈王、金龍王</b>一開始找不到：跟精靈村、人類城鎮同盟才問得到線索（金龍教要你受洗、不再吃人類）。那個村子被消滅，那位王就不會出現。</li>
<li><b>成王試煉</b>：到 S 級，讓八位王都認可你（每位付一種代價；小丑王要看穿他的謊），一位都不殺、不攻擊，就成為第九王。被打上門時守住不算攻擊。</li>
<li>每位王身上有一片<b>管理員的通信記錄</b>，湊齊 8/8 就能去找管理員。</li></ul>`],
 ["種族神兵、S 級地城、回家",`<ul><li><b>種族神兵</b>：人類、精靈、矮人、半身人、蛙人、諾姆、鳥人、蜥蜴人各一件。那個聚落跟你同盟或稱臣就會交給你；掠奪或消滅可以搶過來。只在你自己身上、只在關鍵戰有用。</li>
<li><b>S 級地城</b>：第 6～8 章一開，8 個地城標在地圖上。要三個人（你＋兩位同行）；三階段都要贏，輸一階段全員傳回巢穴，沒人會死。打贏拿到神器、S 級核心和一件秘寶，地城就關了。</li>
<li>核心和秘寶在技能頁：吃核心學一個 S 級技能、吸收秘寶學它的技能，但<b>核心回家要用</b>。</li>
<li><b>回家</b>：神器 8 件、S 級核心、精靈王的儀式都有了，故事頁下面會出現回家的儀式。</li></ul>`],
 ["遇到怪事、存檔",`<ul><li>AI 有時會寫錯或漏掉東西（地點、物品、同伴位置）。點 <b>OOC</b> 跟「規則助手」說一聲，它會幫你更正。巢穴位置請用「搬家」，不要靠 OOC。</li>
<li>這回合不滿意可以「重試」，做錯了可以「撤回」。</li>
<li>存檔只在這台裝置的瀏覽器裡。換裝置前、或怕不見，先到 ⚙ <b>匯出存檔</b>。</li></ul>`]
];
function guideHTML(){return `<div class="note" style="margin-bottom:6px">點標題展開。先看前兩節就能玩，其他遇到了再回來看（右上角「？」隨時能開）。</div>`+GUIDE.map(([h,b],i)=>`<details class="tut"${i<2?" open":""}><summary>${h}</summary><div class="tutb">${b}</div></details>`).join("")}
function openGuide(){gbody.innerHTML=guideHTML();gsheet.classList.add("open");if(typeof sheetHist==="function")sheetHist()}
function closeGuide(pop){const was=gsheet.classList.contains("open");gsheet.classList.remove("open");ls.s("guide_seen","1");if(was&&pop!==true&&typeof dropHist==="function")dropHist()}   /* v0.67：pop＝按了返回鍵，不用再退一步 */
help.onclick=openGuide; gdone.onclick=()=>closeGuide(); gx0.onclick=()=>closeGuide(); gsheet.onclick=e=>{if(e.target===gsheet)closeGuide()};

/* v0.70：背包卡（技能頁和故事頁的「背包」彈出頁共用） */
function bagCardHTML(){return `${gearHTML()}<div class="card"><h3>背包</h3>${S.corpses.length+S.items.length?`${S.corpses.map((c,i)=>`<div class="crow">🍖 ${esc(c.name)}（${c.lv}級・${c.harvested?"原料已拆・":""}${isFresh(c)?`新鮮，還有 ${24-ageOf(c)} 小時`:`不新鮮了，${Math.max(0,72-ageOf(c))} 小時後爛掉`}）${c.evo?"":`<button class="tl" data-cd="${i}">${CD===i?"確定拿掉？":"已經給人／丟掉"}</button>`}${takeBtn(c,i).replace('class="it harv"','class="tl"')}</div>`).join("")}${S.items.map((it,i)=>{const m=matOf(it);return `<div class="crow">${m?`✦ ${esc(it)}（${m.skill?`魔法物品，附帶「${esc(m.skill.n)}」`:m.fx?`魔法物品，${esc(fxDesc(m.fx))}`:m.unique?"種族神兵":"魔法原料"}・${m.lv}級）`:esc(it)}<span class="ibtn">${itemBtns(it,i,"tl")}</span>${POTION(it)?`${S.npcs.map((x,n)=>({x,n})).filter(o=>o.x.where===S.at&&!S.party.some(p=>p.n===o.x.n)&&relOf(o.x)<2).map(o=>`<button class="tl" data-pn="${i}|${o.n}">給 ${esc(o.x.n)}</button>`).join("")}${POTION(it)!=="藍"?S.party.filter(p=>p.tags.includes("負傷")||p.tags.includes("重傷")).map(p=>`<button class="tl" data-pa="${i}|${S.party.indexOf(p)}">給 ${esc(p.n)}</button>`).join(""):""}`:""}</div>`}).join("")}`:`<div class="empty">什麼都沒有。</div>`}
      ${escCraftBtn().join("")}${craftHTML()}${forgeHTML()}<div class="note" style="margin-top:6px">🍖 是食材：新鮮的吃了能學技能。✦ 是魔法原料或魔法物品：不會壞，吃了能學技能；魔法物品帶在身上時，它的技能可以在判定時拿來用。打倒對手就會掉魔法原料、部位或藥，屍體照樣能吃；部位和魔法原料可以在上面「做裝備」。其他物品吃了只是硬吞。</div></div>`}
