const scene=document.querySelector('#scene'), tools=document.querySelector('#tools'), statusLine=document.querySelector('#status');
const dialog=document.querySelector('#window'), body=document.querySelector('#body'), heading=document.querySelector('#heading');
const state={place:'title', unlocked:new Set(['bar']), clues:new Set(), dossiers:new Set(), show:false, sentence:0, alohaVisited:false};
const strangerQuestionOrders=[
 [4,2,5,3,1],
 [1,4,2,3,5],
 [3,2,1,4,5],
 [1,2,4,5,3],
 [4,3,2,5,1]
];
const strangerProgress=new Map();
const strangerPassScore=3;
function strangerQuestionAt(place){
 if(!strangerProgress.has(place)){
  const order=strangerQuestionOrders[Math.floor(Math.random()*strangerQuestionOrders.length)];
  strangerProgress.set(place,{order,index:0,correct:0});
 }
 const {order,index,correct}=strangerProgress.get(place);
 return {number:order[index]??null,position:index+1,total:order.length,correct};
}
function recordStrangerAnswer(place,correct){
 if(strangerQuestionAt(place).number===null)return;
 const progress=strangerProgress.get(place);
 progress.index++;
 if(correct)progress.correct++;
}
const xmStations={
 bar:{code:'AB',flag:'bottle-tip',ready:'heard-Wirtin_1',prompt:'Hört euch zuerst die Wirtin an.',book:'Märchenonkel',notes:fairyTales,answers:[['Rotkäppchen'],['Schneewittchen','Scheewittchen'],['Hänsel und Gretel','Hänsel & Gretel'],['Aschenputtel'],['Bremen','nach Bremen']]},
 koeln:{code:'K',flag:'lock-tip',ready:'rock',prompt:'Findet zuerst Loreleys Zuhause.',book:'Reiseleiterin',notes:[
  ['Ankommen in Köln','Du kommst aus dem Bahnhof und willst gerade nach dem Weg fragen. Dann schaust du nach oben. Da steht er schon: der Kölner Dom! Seine zwei Türme sind so hoch, dass du beim Schauen fast deinen Hut verlierst. Der Dom ist die bekannteste Kirche der Stadt. Von dort kannst du zu Fuß ans Wasser gehen. Köln liegt am Rhein, und am Ufer kannst du den Schiffen zusehen.'],
  ['Ein Pirat bestellt ein Bier','Im Karneval sind die Straßen voll. Leute in Kostümen tanzen, und beim Umzug fliegen Süßigkeiten durch die Luft. Neben dir steht ein Pirat. Keine Sorge, der will nur ein Kölsch. So heißt das bekannte Bier aus Köln. Es kommt in einem schmalen Glas, das man eine Stange nennt. Der Pirat bestellt drei. Der Kellner bringt ihm drei Gläser und fragt: „Kommt Ihre Mannschaft auch noch?“'],
  ['Weiter am Rhein','Wenn du den Rhein weiter hinauffährst, kommst du zum Loreleyfelsen. Dort ist der Fluss eng und macht eine Kurve. Vom Ufer aus sieht das Wasser ganz ruhig aus. Aber dort fließt es schnell. Die starke Strömung macht die Fahrt für Schiffe gefährlich. Vom Land aus kannst du dir die Stelle in Ruhe ansehen. Dabei bleibt auch dein Hut trocken.']
 ],answers:[['Rhein','am Rhein'],['Karneval','Kölner Karneval','der Karneval'],['Kölsch','Kölschbier'],['Strömung','starke Strömung','die starke Strömung'],['Kölner Dom','der Kölner Dom','Dom','der Dom']]},
 hh:{code:'HH',flag:'loading-plan',ready:'heard-St_1',prompt:'Sprecht zuerst mit Störtebeker.',book:'Hafenaushang',notes:[
  ['Moin, komm mal mit','Moin! Du willst den Hafen sehen? Dann gehen wir erst mal ans Wasser. Das da ist die Elbe. An diesem Fluss liegt der Hamburger Hafen. In Altona gibt es einen Fischmarkt. Da kannst du Fisch kaufen oder einfach am Wasser spazieren gehen. Nur mit dem Fischbrötchen musst du aufpassen. Die Möwen hier fragen nicht, ob sie mal probieren dürfen.'],
  ['Der Michel und die alten Speicher','Siehst du den hohen Kirchturm da drüben? Das ist Sankt Michaelis. Hier sagen wir einfach Michel. Spart Zeit, wenn es regnet und du jemandem den Weg erklären musst. Weiter am Wasser stehen viele alte Lagerhäuser aus rotem Backstein. Das Viertel heißt Speicherstadt. Früher kamen Waren aus vielen Ländern hier an. Die Leute haben sie in den Häusern gelagert. So viele Treppen! Da bin ich froh, dass ich heute nur mein Fischbrötchen tragen muss.'],
  ['Noch ein Stück bis zur Alster','Wenn du noch trockene Füße hast, gehen wir zum Jungfernstieg. Die Straße liegt an der Binnenalster. Im Jahr 1838 bekam sie als erste Straße in Deutschland einen Belag aus Asphalt. Das war damals etwas Besonderes. Heute laufen die Leute einfach drüber. Kannste ihnen nicht übel nehmen. Wer nach Hause will, guckt selten auf die Straße und denkt: Mensch, Geschichte!']
 ],answers:[['Elbe','an der Elbe','die Elbe'],['Fischmarkt','einen Fischmarkt','Hamburger Fischmarkt'],['Michel','der Michel','Hamburger Michel'],['Speicherstadt','die Speicherstadt'],['Jungfernstieg','der Jungfernstieg']]}
};
function xmClip(station,n){return 'XM/XM_'+n+'_'+station.code;}
let xmReactions=[];
function nextXmReaction(){
 if(!xmReactions.length)xmReactions=[1,2,3,4,5];
 return xmReactions.splice(Math.floor(Math.random()*xmReactions.length),1)[0];
}
xmStations.koeln.notes.push(['Das Wappen von Köln','Jede Stadt hat ein Zeichen. Dieses Zeichen nennt man Wappen. Auf dem Wappen der Stadt Köln sieht man oben drei goldene Kronen. Eine Krone trägt man auf dem Kopf. Die drei Kronen erinnern an die Heiligen Drei Könige. Weiter unten sieht man elf schwarze Tropfen. Für das Schloss müsst ihr auf die Kronen achten.']);
readingChinese['Das Wappen von Köln']='每座城市都有自己的标志，叫作徽章（Wappen）。科隆徽章上方有三顶金色王冠（Kronen）。王冠戴在头上。这三顶王冠让人想到东方三贤士。下方有十一滴黑色的水滴。开锁时，请留意王冠。';
Object.assign(readingGlossary,{'Wappen':'徽章','Krone':'王冠','Kronen':'王冠（复数）'});
const readingPages=new Map(), readingMarks=new Set();
Object.assign(readingGlossary,{
 'Detektiven':'侦探','Auftrag':'任务','hört euch an':'听一听','Untersucht':'检查；调查',
 'sammelt Hinweise':'收集线索','eine Spur':'一条线索','Fahrkarte':'车票',
 'Leertaste':'空格键','Klickstellen zeigen':'显示可点击的位置'
});
Object.assign(readingGlossary,{
 'Goldene Zunge':'金舌头','Zunge':'舌头','Mund':'嘴','öffnet':'打开','Zettel':'纸条','weg':'不见了',
 'darum':'因此','besondere Kraft':'特殊的力量','jemanden':'某人（第四格）','um etwas bitte':'请求得到某物',
 'diese Person':'这个人','zum Beispiel':'例如','Schiff':'船','Politiker':'政治家','ehrlich gesagt':'说实话',
 'gefällt':'使……喜欢','niemand':'没有人','zurück':'回来；归还','dafür':'为此；作为回报','zahle':'支付',
 'Million':'百万','Notizbuch':'笔记本','an jedem Ort':'在每个地点','darin':'在里面','schreiben Sie auf':'请记下来',
 'Suche':'寻找','ein paar':'几个','reichen':'足够','verloren':'丢失了','gestohlen':'偷走了','Gewinner':'获胜者',
 'versprochen':'答应了','Gefängnis':'监狱','hingerichtet':'处决了','Mannschaft':'全体船员',
 'Geheimnis':'秘密','Hinweis':'提示；线索','Hinweise':'提示；线索（复数）','Verdächtigen':'嫌疑人',
 'Aufenthaltsort':'所在地','alleine':'独自','plötzlich':'突然','trotzdem':'尽管如此；还是',
 'bemerkt':'注意到','bemerkte':'注意到了','Nachricht':'消息','bezahle':'支付','Fahrkarten':'车票',
 'Frühstück':'早餐','Kuchen':'蛋糕','Wein':'葡萄酒','Korb':'篮子','Wald':'森林','Wolf':'狼',
 'Schloss':'锁；城堡','Schlüssel':'钥匙','Fass':'桶','Fässer':'桶（复数）','Kiste':'箱子',
 'Zauberwort':'咒语','Ratten':'老鼠（复数）','Magie':'魔法','Reihenfolge':'顺序',
 'Stimme':'声音','Schmuck':'首饰','blond':'金发的','Strömung':'水流；流速','Ufer':'岸边',
 'Wappen':'徽章','Krone':'王冠','Kronen':'王冠（复数）','Leichenschmaus':'丧宴',
 'Speicherstadt':'仓库城','Lagerhäuser':'仓库','gelagert':'储存了','Backstein':'砖',
 'Binnenalster':'内阿尔斯特湖','Belag':'铺面','Asphalt':'沥青','Möwen':'海鸥','Kirchturm':'教堂塔楼',
 'Spur':'线索','Erbe':'遗产','gierig':'贪婪的','retten':'营救','Strafe':'惩罚',
 'Auftraggeber':'委托人','solo':'单身','Gebirge':'山脉','Gespräch':'谈话','Geduld':'耐心'
});
const readingTerms=Object.keys(readingGlossary).sort((a,b)=>b.length-a.length);
const readingPattern=new RegExp('(?<![\\p{L}])('+readingTerms.join('|')+')(?![\\p{L}])','giu');
function appendReadingWords(p,paragraph,translate){
 let end=0;
 for(const match of paragraph.matchAll(readingPattern)){
  p.append(document.createTextNode(paragraph.slice(end,match.index)));
  button(p,match[0],()=>translate(match[0]),'reading-word');
  end=match.index+match[0].length;
 }
 p.append(document.createTextNode(paragraph.slice(end)));
}
function helpedParagraph(text,parent){
 const paragraph=node('p','',parent);
 const translation=node('span','',paragraph);
 translation.className='reading-translation';translation.hidden=true;translation.setAttribute('role','status');
 const content=node('span','',paragraph);
 appendReadingWords(content,text,word=>{
  const term=readingTerms.find(entry=>entry.toLowerCase()===word.toLowerCase());
  translation.hidden=false;translation.textContent=word+' · '+readingGlossary[term];
 });
 return paragraph;
}
function xmBook(station,parent){
 if(!readingPages.has(station.code))readingPages.set(station.code,0);
 const fairy=station.code==='AB';
 const index=readingPages.get(station.code)??0;
 const pages=station.notes;
 const current=fairy?[pages[index]]:pages;
 if(parent)parent.replaceChildren();else open(station.book);
 const reader=node('article','',parent||body);reader.className='reading-page';
 const toolbar=node('div','',reader);toolbar.className='reading-tools';
 const translation=node('p','',reader);translation.className='reading-translation';
 translation.setAttribute('role','status');translation.hidden=true;
 function translate(word){
  const term=readingTerms.find(entry=>entry.toLowerCase()===word.trim().replace(/[.,!?„“]$/,'').toLowerCase());
  translation.hidden=false;
  translation.textContent=term?term+' · '+readingGlossary[term]:'Tippe auf ein unterstrichenes Wort, um es auf Chinesisch nachzuschlagen.';
 }
 button(toolbar,'中文 · Wort nachschlagen',()=>{
  const selection=window.getSelection();
  translate(selection&&reader.contains(selection.anchorNode)?String(selection):'');
 }).addEventListener('pointerdown',event=>event.preventDefault());
 if(fairy){
  const changePage=delta=>{readingPages.set(station.code,index+delta);xmBook(station,parent);};
  button(toolbar,'← Zurück',()=>changePage(-1)).disabled=index===0;
  node('span',(index+1)+' / '+pages.length,toolbar);
  button(toolbar,'Weiter →',()=>changePage(1)).disabled=index===pages.length-1;
  const art=node('img','',reader);art.className='fairy-art';art.src='assets/maerchen-'+(index+1)+'.webp';art.alt=pages[index][0];
 }
 if(!fairy){
  const art=node('img','',reader);art.className='fairy-art';
  art.src='assets/'+(station.code==='K'?'koeln-collage':'hamburg-collage')+'.webp';
  art.alt=station.code==='K'?'Collage mit Dom, Karneval und Loreleyfelsen':'Collage mit Hafen, Fischmarkt, Michel, Speicherstadt und Binnenalster';
 }
 for(const [section,[title,text]] of current.entries()){
  node('h3',title,reader);
  if(readingChinese[title])mamaTranslation('reading-'+title,readingChinese[title],reader);
  for(const [i,paragraph] of text.split('\n\n').entries()){
   const row=node('div','',reader);row.className='reading-paragraph';
   const key=[station.code,index,section,i].join(':');
   const mark=button(row,'◆',()=>{
    if(readingMarks.has(key))readingMarks.delete(key);else readingMarks.add(key);
    paint();
   },'reading-marker');
   const p=node('p','',row);
   function paint(){
    const marked=readingMarks.has(key);
    row.classList.toggle('reading-marked',marked);
    mark.setAttribute('aria-pressed',String(marked));
    mark.setAttribute('aria-label',marked?'Markierung entfernen':'Absatz markieren');
   }
   paint();
   appendReadingWords(p,paragraph,translate);
  }
 }
 if(fairy&&index===2)node('p','In späteren Fassungen heißt das Haus auch Lebkuchenhaus.',reader);
 if(fairy){
  const footer=node('div','',reader);footer.className='reading-tools';
  button(footer,'← Zurück',()=>{readingPages.set(station.code,index-1);xmBook(station,parent);}).disabled=index===0;
  button(footer,'Weiter →',()=>{readingPages.set(station.code,index+1);xmBook(station,parent);}).disabled=index===pages.length-1;
 }
}
function xmHint(station){
 const clip=station.code==='K'?'XM/XM_K_Hinweis':xmClip(station,7);
 const finish=()=>{
  state.clues.add(station.flag);updateQuest();

 };
 speak('fremder',clip);
 if(state.clues.has('heard-'+clip))state.clues.add(station.flag);
 body.querySelector('audio').addEventListener('ended',finish,{once:true});
 if(station.code==='K'){
  const next=button(body,'Weiter',()=>speak('fremder','XM/XM_7_K',loreLock,'Zum Schloss'));
  next.disabled=!state.clues.has('heard-'+clip);
  body.querySelector('audio').addEventListener('ended',()=>{next.disabled=false;},{once:true});
 }
}
const xmCorrectLines=['Richtig. Na also.','Stimmt. Weiter.','Genau. Geht doch.','Richtig. Das lasse ich gelten.','Korrekt. Ich bin fast beeindruckt.'];
let lastXmCorrect=-1;
function xmCorrectFeedback(place){
 const index=(lastXmCorrect+1+Math.floor(Math.random()*(xmCorrectLines.length-1)))%xmCorrectLines.length;
 lastXmCorrect=index;
 message('X. Mac',xmCorrectLines[index]);
 portrait('fremder',body);
 const audio=node('audio','',body);
 audio.src='audio/XM/XM_'+(index+1)+'_R.mp3';
 audio.play().catch(()=>{});
 button(body,'Weiter',()=>strangerQuiz(place));
}
function strangerQuiz(place){
 const station=xmStations[place],question=strangerQuestionAt(place);
 if(question.number===null){
  if(question.correct>=strangerPassScore){xmHint(station);return;}
  message('X. Mac',question.correct+' von '+question.total+' richtig. Für meinen Tipp braucht ihr drei richtige Antworten.');
  button(body,'Noch einmal versuchen',()=>{strangerProgress.delete(place);strangerQuiz(place);});
  return;
 }
 const clip=xmClip(station,question.number+1);
 speak('fremder',clip);
 node('p','Frage '+question.position+' von '+question.total,body);
 const audio=body.querySelector('audio');
 const form=node('form','',body);
 const label=node('label','Antwort',form);
 const input=node('input','',label);input.required=true;input.autocomplete='off';
 const submit=node('button','Antwort prüfen',form);submit.type='submit';
 input.disabled=submit.disabled=!state.clues.has('heard-'+clip);
 audio.addEventListener('ended',()=>{input.disabled=submit.disabled=false;},{once:true});
 form.onsubmit=event=>{
  event.preventDefault();
  if(submit.disabled||!normalize(input.value))return;
  const correct=station.answers[question.number-1].some(value=>normalize(value)===normalize(input.value));
  recordStrangerAnswer(place,correct);
  if(correct){xmCorrectFeedback(place);return;}
  speak('fremder','XM/XM_'+nextXmReaction()+'_X',()=>strangerQuiz(place),'Weiter');
  const reaction=body.querySelector('audio');
  reaction.addEventListener('error',()=>{body.querySelector('button').disabled=false;},{once:true});
  reaction.play().catch(()=>{});
 };
}
function meetXm(place){
 const station=xmStations[place];
 if(!state.clues.has(station.ready)){message('X. Mac',station.prompt);return;}
 const intro=xmClip(station,1);
 if(state.clues.has('heard-'+intro)){strangerQuiz(place);return;}
 speak('fremder',intro,()=>strangerQuiz(place),'Fragen starten');
}
const places={title:['title','Die Goldene Zunge'],bar:['bar','Hamburg · Aloha-Bar'],koeln:['koeln','Kölner Spur · Loreleyfelsen'],hh:['hh','Hamburger Hafen'],rb:['rb','Riesengebirge'],hhkai:['hhkai','Hamburg · Richtplatz'],end:['end','Du bist reich'],secret:['sec_end','Leichenschmaus']};
const people={rich:'Richard',wirt:'Wirtin',lore:'Loreley',sto:'Störtebeker',rub:'Rübezahl',kai:'Mann am Kai',fremder:'X. Mac'};
const dossiers={
 lore:'Loreley ist eine Figur aus einer alten Sage. Sie sitzt auf einem hohen Felsen und kämmt ihr goldenes Haar. Dabei singt sie. Die Schiffer hören ihr zu und achten nicht mehr auf den Fluss. Der Felsen heißt heute Loreleyfelsen.',
 sto:'Klaus Störtebeker ist ein berühmter Seeräuber aus Norddeutschland. In der Sage fährt er mit seiner Mannschaft über das Meer. Gemeinsam greifen sie andere Schiffe an. Sein Name ist eng mit Hamburg verbunden.',
 rub:'Rübezahl ist ein Berggeist aus dem Riesengebirge. Das Gebirge liegt zwischen Tschechien und Polen. In manchen Geschichten hilft er armen Menschen. Wer gierig ist, bekommt von ihm eine Lektion. Auf Tschechisch heißt er Krakonoš.'
};
const evidence={
 note:['Loreleys Zettel','Ich bin heute unterwegs. Wenn du mich suchst, schau nach, wo ich heute singe. — Loreley'],
 diary:['Loreleys Tagebuch','Richard hat mir alles geglaubt. Wir haben bis zum Morgen Absinth getrunken. Er war so müde, dass er gar nicht bemerkt hat, dass ich seine Goldene Zunge gestohlen habe.'],
 advert:['Bierwerbung','Auf dem Plakat ist ein Mann mit langen Haaren und dunklem Mantel. Darunter steht: Störtebeker Pils.'],
 poker:['Pokerzettel','Störtebeker setzt die Goldene Zunge. Rübezahl setzt seinen Platz auf dem Schiff. Gewinner: Rübezahl.'],
 mountain:['Zettel von Störtebeker','Du suchst den Mann, der beim Poker gewonnen hat? Schau in seine Akte. Dort findest du ihn. — Störtebeker']
};
function node(tag,value,parent){const el=document.createElement(tag);if(tag==='audio')el.setAttribute('controlsList','nodownload');if(value)el.textContent=value;parent?.append(el);return el;}
function button(parent,label,action,cls){const b=node('button',label,parent);b.type='button';b.onclick=action;if(cls)b.className=cls;return b;}
let titleMusic, warehouseMusic, mamaMusic, introAudio;
function stopMamaMusic(){
 const music=mamaMusic;mamaMusic=null;
 if(!music)return;
 let step=5;
 const fade=setInterval(()=>{
  music.volume=.08*--step/5;
  if(!step){clearInterval(fade);music.pause();}
 },40);
}
let warehouseMuted=false;
function stopWarehouseMusic(){warehouseMusic?.pause();warehouseMusic=null;}
function open(title){if(title!=='李丽丽和李磊磊 · 第一个任务')introAudio?.pause();stopMamaMusic();stopWarehouseMusic();dialog.classList.remove('warehouse-window','evidence-window','intro-window','phone-window');dialog.onkeydown=null;heading.textContent=title;body.replaceChildren();if(!dialog.open)dialog.showModal();}
function message(title,value){open(title);node('p',value,body);}
function idlePortrait(id,label,parent,fallback){
 const frame=node('div','',parent);
 frame.className='portrait idle-portrait';
 frame.setAttribute('role','img');
 frame.setAttribute('aria-label',label);
 if(fallback){
  const image=node('img','',frame);
  image.src=fallback;image.alt='';
 }
 mountNpcIdle(frame,characterIdles[id]);
}
function portrait(id,parent){
 if(id==='kai'){idlePortrait(id,people[id],parent,'assets/kai.webp');return;}
 const p=node('div','',parent);
 p.className='portrait';
 p.style.backgroundImage='url(assets/'+(id==='fremder'?'strang_sprite':id)+'.webp)';
 p.setAttribute('role','img');
 p.setAttribute('aria-label',people[id]);
}
dialog.addEventListener('close',()=>{if(dialog.open)return;introAudio?.pause();stopMamaMusic();stopWarehouseMusic();body.replaceChildren();});
function speak(id,clip,next,label){
 open(people[id]);portrait(id,body);
 const audio=node('audio','',body);audio.controls=true;audio.src='audio/'+clip+'.mp3';audio.preload='metadata';
 const script=hearingScripts[clip];
 if(script&&placeCleared(script[0]))mamaTranslation(clip,script[3],body);
 audio.addEventListener('error',()=>node('p','Die Aufnahme konnte nicht geladen werden. Öffnet das Gespräch erneut.',body),{once:true});
 const advance=next?button(body,label,next):null;
 if(advance)advance.disabled=!state.clues.has('heard-'+clip);
 audio.addEventListener('ended',()=>{
  state.clues.add('heard-'+clip);updateQuest();
  if(advance)advance.disabled=false;
  if(clip==='Lore_2')find('advert');
  if(clip==='St_2')find('mountain');
 });
}
const evidenceChinese={
 note:'我今天出门了。如果你找我，就看看我今天在哪里唱歌。——罗蕾莱',
 diary:'理查德相信了我的一切。我们喝苦艾酒，一直喝到早上。他太累了，根本没有发现我偷走了他的金舌头。',
 advert:'海报上有个长发、穿深色大衣的男人。下面写着：施特尔特贝克啤酒。',
 poker:'施特尔特贝克拿金舌头下注。吕贝察尔拿自己的船位下注。获胜者：吕贝察尔。',
 mountain:'你在找打扑克赢了的那个人？看看他的人物档案，你就能找到他。——施特尔特贝克'
};
const evidenceArt={note:'beweis-loreley-zettel',diary:'beweis-tagebuch',poker:'beweis-poker'};
function find(id){
 state.clues.add(id);
 if(id==='note'){
  state.dossiers.add('lore');
 }
 if(id==='advert')state.dossiers.add('sto');
 if(id==='mountain')state.dossiers.add('rub');
 open(evidence[id][0]);
 if(evidenceArt[id]){
  dialog.classList.add('evidence-window');
  const layout=node('div','',body);layout.className='evidence-layout';
  const paper=node('div','',layout);paper.className='evidence-paper '+id;
  const art=node('img','',paper);art.src='assets/'+evidenceArt[id]+'.webp';art.alt='';
  const writing=node('p',evidence[id][1],paper);writing.className='evidence-handwriting';
  writing.setAttribute('aria-hidden','true');
  const readable=node('section','',layout);readable.className='evidence-readable';
  node('h3','Lesefassung · 清晰文本',readable);
  helpedParagraph(evidence[id][1],readable);
  mamaTranslation('box-'+id,evidenceChinese[id],readable);
 }else{
  helpedParagraph(evidence[id][1],body);
  mamaTranslation('box-'+id,evidenceChinese[id],body);
 }
 if(['note','advert','mountain'].includes(id)){
  node('p','Informiert jetzt Richard. Wer ist die verdächtige Person, und wo ist sie? 请告诉理查德：嫌疑人是谁？在哪里？',body);
  button(body,'Richard informieren · 告诉理查德',richard);
 }
 updateQuest();
 if(id==='advert'){
  const poster=node('img','',body);poster.className='poster';poster.src='assets/werbung.webp';
  poster.alt='Störtebeker Pils – Nordisch derbe';
 }
}
const dinnerScenes={
 buffet:['HH_Schmaus','Du bist satt.','HH_Schmaus.mp3','Musik zum Hamburger Schmaus'],
 mamaDinner:['mama-essen','Zurück nach Hause','Mama_Schmaus.mp3','Mamas Ansprache'],
 richardDinner:['richard-essen-v2','Mit Richard essen gehen','Richard_Schmaus.mp3','Imbissradio und Regen']
};
let dinnerVoice,dinnerMusic;
const endingTracks={end:'Win.mp3',secret:'Schmaus.mp3'};
let endingAudio;
let walkingSceneView, refreshSceneHotspots;
const actionLine=document.querySelector('#scene-action');
let actionTimer;
function clearSceneAction(){
 clearTimeout(actionTimer);
 actionLine.textContent='';
}
function sceneAction(label,action){
 return ()=>{
  clearSceneAction();
  actionLine.textContent=label;
  actionTimer=setTimeout(clearSceneAction,3800);
  action();
 };
}
function travel(place){
 introAudio?.pause();introAudio=null;
 dinnerVoice?.pause();
 dinnerMusic?.pause();
 dinnerVoice=null;
 dinnerMusic=null;
 if(dialog.open)dialog.close();
 titleMusic?.pause();
 titleMusic=null;
 endingAudio?.pause();
 endingAudio=null;
 state.place=place;
 render();
 if(Object.hasOwn(endingTracks,place)){
  const audio=new Audio('audio/'+endingTracks[place]);
  endingAudio=audio;
  audio.play().catch(()=>{
   if(endingAudio===audio)button(tools,'Musik abspielen',()=>audio.play().catch(()=>{}));
  });
 }
}
const npcIdles={
 rich:'seated', wirt:'sway', strang_sprite:'still',
 lore:'sway', sto:'shift', rub:'shift', kai:'still', reiseleiterin:'sway'
};
function hot(label,rect,action,id,parent=scene){
 const b=button(parent,'',action,'hot'+(id?' sprite':''));b.setAttribute('aria-label',label);
 ['left','top','width','height'].forEach((key,i)=>b.style[key]=rect[i]+'%');
 if(id){
  const asset=id==='fremder'?'strang_sprite':id;
  const sheet=['rich','lore','sto','rub','strang_sprite','wirt'].includes(asset);
  if(sheet||['reiseleiterin','kai'].includes(asset)){
   const frame=node('span','',b);frame.className='npc-frame';
   const sprite=node('img','',frame);sprite.src='assets/'+asset+'.webp';sprite.alt='';
   sprite.className='npc-sprite '+(sheet?'npc-sheet':'npc-single');
   sprite.dataset.idle=npcIdles[asset];
   if(Object.hasOwn(characterIdles,asset))mountNpcIdle(frame,characterIdles[asset]);
  }else b.style.backgroundImage='url(assets/'+asset+'.webp)';
 }
 node('span',label,b).className='tag';
 return b;
}
function normalize(s){return s.toLowerCase().trim().normalize('NFC').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/oe/g,'o').replace(/ue/g,'u').replace(/ae/g,'a').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');}
function ask(fields,validate,success){
 const form=node('form','',body);
 const inputs=fields.map(name=>{const l=node('label',name,form);const input=node('input','',l);input.required=true;input.autocomplete='off';return input;});
 const submit=node('button','Prüfen',form);submit.type='submit';
 const feedback=node('p','',form);feedback.setAttribute('role','status');
 form.onsubmit=e=>{e.preventDefault();if(validate(inputs.map(i=>normalize(i.value))))success();else feedback.textContent='Das klingt unlogisch. Denkt weiter.';};
}
const tickets={
 bar:['note',['loreley'],['koln'],'koeln','Köln'],
 koeln:['advert',['stortebeker','stortebecker','klausstortebeker','storte'],['hamburg','hamburgerhafen','hh'],'hh','Hamburg'],
 hh:['mountain',['rubezahl'],['riesengebirge'],'rb','ins Riesengebirge']
};
function richard(viaPhone){
 const remote=viaPhone===true;
 open('Richard von Roggenfänger');portrait('rich',body);
 if(remote){
  node('p','Richard antwortet per Nachricht.',body);
 }else{
  const mumble=node('audio','',body);
  mumble.src='audio/mumble.mp3';mumble.play().catch(()=>{});
 }
 if(state.place==='bar'){
  if(!state.clues.has('notebook')){
   state.clues.add('notebook');updateQuest();
  }
  if(!remote)helpedParagraph('Richard öffnet den Mund, aber er kann nicht sprechen. Er gibt euch einen Zettel.',body);
  helpedParagraph('Meine Goldene Zunge ist weg! Sie war in meinem Mund. Jetzt habe ich keine Zunge mehr. Darum kann ich nicht sprechen und muss Ihnen schreiben.',body);
  helpedParagraph('Die Zunge hat eine besondere Kraft. Wenn ich jemanden um etwas bitte, muss diese Person Ja sagen und tun, was ich will. Wenn ich zum Beispiel sage: „Geben Sie mir Ihr Schiff“, dann gibt sie mir das Schiff.',body);
  helpedParagraph('Ich bin Politiker. Ich muss vor vielen Menschen sprechen. Und ehrlich gesagt gefällt es mir, wenn niemand Nein zu mir sagt. Bitte bringen Sie mir die Zunge zurück. Dafür zahle ich Ihnen eine Million Euro.',body);
  helpedParagraph('In eurem Handy könnt ihr zu jedem Ort Notizen machen. Schreibt auf, was ihr hört oder seht und was euch bei der Suche hilft. Ein paar Wörter reichen.',body);
 }
 const ticket=tickets[state.place];if(!ticket)return;
 const [clue,names,targets,to,city]=ticket;
 if(state.unlocked.has(to)){button(body,'Zur Karte',()=>showNuckel('map'));return;}
 if(!state.clues.has(clue)){helpedParagraph('Findet zuerst eine Spur. Dann bezahle ich eure Fahrkarte.',body);return;}
 ask(['Wer war es wirklich?','Wo ist die Person?'],([name,target])=>names.includes(name)&&targets.includes(target),()=>{
 playSuccessSound('ticket');state.unlocked.add(to);message('Richard','Sehr clever, ich gebe euch das Ticket.');button(body,'Zur Karte',()=>showNuckel('map'));updateQuest();
 });
}
function map(parent){
 const board=node('div','',parent);board.className='map';
 board.innerHTML='<svg viewBox="0 0 430 344" role="img" aria-label="Schematische Karte von Deutschland und dem Riesengebirge"><path d="M125 28L157 38 176 26 197 45 228 43 249 71 240 105 265 136 250 157 266 180 237 210 254 235 219 273 181 265 154 289 126 262 96 270 80 242 86 210 61 186 72 153 64 118 86 102 85 70 114 62Z" fill="#36346b" stroke="#a6a0da" stroke-width="2"/></svg>';
 for(const [key,label,x,y] of [['bar','Aloha-Bar',30,15],['hh','Hamburger Hafen',51,28],['koeln','Köln',21,54],['rb','Riesengebirge',76,55],['hhkai','Richtplatz',69,13]]){
 if(key==='hhkai'&&!state.unlocked.has(key))continue;
 const b=button(board,state.unlocked.has(key)?label:'???',()=>travel(key));b.disabled=!state.unlocked.has(key);b.style.left=x+'%';b.style.top=y+'%';
 }
}
function currentObjective(){
 const has=clue=>state.clues.has(clue);
 const route=tickets[state.place];
 if(route&&state.unlocked.has(route[3]))return 'Öffnet die Karte und reist zum nächsten freigeschalteten Ort.';
 if(route&&has(route[0]))return 'Schaut ins Personendossier. Meldet Richard, wen ihr sucht und wohin ihr fahren wollt.';
 switch(state.place){
  case 'bar':
   if(!has('heard-Wirtin_1'))return 'Sprecht mit Richard und hört euch die Aussage der Wirtin an.';
   return has('bottle-tip')?'Untersucht die Flaschen. Die Wirtin, die Getränkekarte und X. Mac geben euch Hinweise.':'Sprecht mit X. Mac über die Flaschen. Die Märchenonkel-App hilft bei seinen Fragen.';
  case 'koeln':
   if(!has('heard-Lore_1'))return 'Hört euch Loreleys Aussage an.';
   if(!has('rock'))return 'Findet heraus, wie der Felsen heißt, auf dem Loreley zu Hause ist.';
   if(!has('lock-tip'))return 'Fragt X. Mac nach dem Schloss. Die Reiseleiterin hilft bei seinen Fragen.';
   return has('diary')?'Zeigt Loreley das Tagebuch und hört euch ihre Antwort an.':'Öffnet das Schloss am Felsen und sucht das Tagebuch.';
  case 'hh':
   if(!has('heard-St_1'))return 'Hört euch Störtebekers Aussage an.';
   if(!has('loading-plan'))return 'Fragt X. Mac nach dem Ladeplan. Der Hafenaushang hilft bei seinen Fragen.';
   return has('poker')?'Zeigt Störtebeker den Pokerzettel.':'Klickt auf das Fass und verladet die Fässer nach X. Macs Ladeplan.';
  case 'rb':
   if(!has('heard-Ruebe_1'))return 'Hört euch an, was Rübezahl über die Zunge weiß.';
   return has('tongue')?'Setzt die Geschichte in der richtigen Reihenfolge zusammen.':'Findet das Zauberwort und öffnet Rübezahls Kiste.';
  case 'hhkai':return has('paid')?'Der Fall ist gelöst.':'Sprecht mit dem Mann am Kai.';
  default:return 'Findet Richards Goldene Zunge.';
 }
}
const mamaTopics=[
 ['Die Flaschen',2,'bar','heard-Wirtin_1'],
 ['Richards Fahrkarten',3,'bar','note'],
 ['Loreleys Zuhause',4,'koeln','heard-Lore_1'],
 ['Das Kölner Schloss',5,'koeln','rock'],
 ['Die Fässer',6,'hh','loading-plan'],
 ['Rübezahls Kiste',7,'rb','heard-Ruebe_1'],
 ['Den Fall rekonstruieren',8,'rb','tongue']
];
let mamaGreeted=false;
function playPhoneCall(){
 const ring=new Audio("audio/Freizeichen.mp3");
 const finished=new Promise(resolve=>{
  ring.addEventListener("ended",resolve,{once:true});
  ring.addEventListener("error",resolve,{once:true});
  dialog.addEventListener("close",resolve,{once:true});
 });
 dialog.addEventListener('close',()=>ring.pause(),{once:true});
 const done=new Promise(resolve=>setTimeout(resolve,650)).then(async()=>{
  if(!dialog.open)return;
  try{await ring.play();}catch{return;}
  await finished;
 });
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return done;
 try{
  lockAudio??=new Context();
  const play=()=>{
   const start=lockAudio.currentTime;
   function tone(type,frequency,offset,length,volume){
    const oscillator=lockAudio.createOscillator(), gain=lockAudio.createGain();
    const time=start+offset;
    oscillator.type=type;oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.001,time);
    gain.gain.linearRampToValueAtTime(volume,time+.008);
    gain.gain.exponentialRampToValueAtTime(.001,time+length);
    oscillator.connect(gain).connect(lockAudio.destination);
    oscillator.start(time);oscillator.stop(time+length+.008);
    oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
   }
   for(const [pitch,offset] of [[110,0],[82.41,.19]]){
    tone('triangle',pitch,offset,.38,.20);
    tone('sine',pitch*3.01,offset,.15,.07);
   }
  };
  if(lockAudio.state==='running')play();else lockAudio.resume().then(play).catch(()=>{});
 }catch{/* Auch ohne Geräusche bleibt das Telefon benutzbar. */}
 return done;
}
function mamaVoice(clip,parent){
 const line=node('div','',parent);
 line.className='mama-voice';
 idlePortrait('mama','Mama am Telefon',line);
 const audio=node('audio','',line);
 audio.controls=true;
 audio.setAttribute('aria-label','Mamas Aufnahme');
 audio.src='audio/'+clip+'.mp3';
 audio.play().catch(()=>{});
}
function mamaCall(topic){
 open('Mama · '+topic[0]);
 mamaMusic=new Audio('audio/Mama_Musik.mp3');
 mamaMusic.loop=true;mamaMusic.volume=.08;
 mamaMusic.play().catch(()=>{});
 const art=node('img','',body);art.className='poster';art.src='assets/mama-telefon.webp';
 art.alt='Zwei Detektive in einer Telefonzelle sprechen mit Mama.';
 mamaVoice('Mama_'+topic[1],body);
}
function endGame(){
 open('Spiel beenden?');
 node('p','Beim Neustart gehen eure Notizen und euer Fortschritt verloren.',body);
 button(body,'Zurück zur Titelkarte',()=>location.reload());
}
function dinner(host){
 travel(host==='mama'?'mamaDinner':'richardDinner');
}
function renderDinner(place){
 const [,,clip,label]=dinnerScenes[place];
 button(tools,'Zurück zum Richtplatz',()=>travel('hhkai'));
 button(tools,'Spiel beenden',endGame);
 dinnerVoice=node('audio','',tools);
 dinnerVoice.controls=true;
 dinnerVoice.src='audio/'+clip;
 dinnerVoice.setAttribute('aria-label',label);
 if(place==='buffet')dinnerVoice.addEventListener('ended',()=>state.clues.add('heard-HH_Schmaus'),{once:true});
 dinnerVoice.play().catch(()=>{});
 if(place==='mamaDinner'){
  dinnerMusic=new Audio('audio/Mama_Musik.mp3');
  dinnerMusic.loop=true;
  dinnerMusic.volume=.08;
  dinnerMusic.play().catch(()=>{});
 }
}
function mamaMenu(){
 const ringing=playPhoneCall();
 open('Hilfe, Mama!');
 const atEnd=state.place==='end';
 const available=mamaTopics.filter(([, ,place,clue])=>state.unlocked.has(place)&&state.clues.has(clue));

 const choices=node('div','',body);choices.className='reading-tools';
 const notebookHelp=button(choices,'笔记本怎么用？ · Notizbuch erklären',()=>{
  open('Mama · Notizbuch');
  const art=node('img','',body);art.src='assets/mama-telefon.webp';art.className='poster';art.alt='Mama am Telefon';
  mamaVoice('Mama_Notiz',body);
 });
 notebookHelp.disabled=true;ringing.then(()=>{notebookHelp.disabled=false;});
 if(!atEnd&&!available.length)node('p','Hört euch zuerst am Ort um. 先听人物对话，再选择提示。',body);

 if(atEnd){
  const home=button(choices,'Zurück nach Hause',()=>dinner('mama'));home.disabled=true;
  ringing.then(()=>{home.disabled=false;});
  return;
 }
 for(const topic of available){
  const choice=button(choices,topic[0],()=>mamaCall(topic));choice.disabled=true;
  ringing.then(()=>{choice.disabled=false;});
 }
}
const caseNotes={};
const notePrompts={
 bar:'Was habt ihr über die Frau gehört? Was habt ihr deshalb ausprobiert?',
 koeln:'Was habt ihr gehört? Wo habt ihr die passende Information gefunden?',
 hh:'Was hat X. Mac gesagt? Was habt ihr mit den Fässern gemacht?',
 rb:'Was hat Rübezahl erzählt? Welche Spur hilft euch weiter?',
 hhkai:'Was habt ihr zuerst geglaubt? Was erzählt der Käpt’n?',
 end:'Welche zwei Hinweise haben euch geholfen, den Fall zu lösen?',
 secret:'Welche Spur hat euch zu diesem Ende geführt?'
};
function notepad(parent){
 const picker=node('select','',parent);
 picker.setAttribute('aria-label','Ort der Notizen');
 for(const place of Object.keys(notePrompts)){
  if(place!==state.place&&!state.unlocked.has(place)&&!(place==='end'&&state.clues.has('paid')))continue;
  node('option',places[place][1],picker).value=place;
 }
 if(notePrompts[state.place])picker.value=state.place;
 const label=node('label','',parent);
 const prompt=node('span','',label);
 const notes=node('textarea','',label);
 notes.rows=4;
 notes.style.display='block';
 notes.style.width='100%';
 notes.style.boxSizing='border-box';
 notes.placeholder='Schreibt eure Spuren und Vermutungen hier auf.';
 function showNotes(){
  prompt.textContent=notePrompts[picker.value];
  notes.value=caseNotes[picker.value]||'';
 }
 picker.addEventListener('change',showNotes);
 notes.addEventListener('input',()=>{caseNotes[picker.value]=notes.value;});
 showNotes();
}
function archive(parent){
 node('h3','Aktueller Auftrag',parent);
 node('p',currentObjective(),parent);
 const evidenceList=node('section','',parent);
 node('h3','Belege',evidenceList);
 for(const id of state.clues)if(evidence[id])button(evidenceList,evidence[id][0],()=>find(id));
 if(![...state.clues].some(id=>evidence[id]))node('p','Noch keine Belege gefunden.',evidenceList);
 node('h3','Eigene Notizen',parent);
 notepad(parent);
}
const dossierDestinations={lore:'Loreley singt heute in Köln.',sto:'Störtebeker arbeitet heute am Hamburger Hafen.',rub:'Rübezahl ist in seiner Hütte im Riesengebirge.'};
function dossier(parent){
 if(!state.dossiers.size)node('p','Hier erscheinen Figuren, sobald ihr ihre Namen entdeckt.',parent);
 for(const id of state.dossiers){
  node('h4',people[id],parent);
  portrait(id,parent);
  node('p',dossiers[id],parent);
  node('p',dossierDestinations[id],parent);
 }
}
const bottleReactions={
 'Pilz Whisky':{
  trinken:'Viel Alkohol, aber keine Info!',
  essen:'Aua, das tut weh! Wer kontrolliert mich?',
  kussen:'Das war schön, aber nichts passiert.'
 },
 Absinth:{
  trinken:'Bitter! Und die Fee macht, dass die Welt sich dreht.',
  essen:'Schmeckt nicht, wer tippt da eigentlich diesen Quatsch?',
  kussen:'Klirr. Hinter der Flasche fällt ein Zettel auf den Tresen.'
 },
 'Störtebeker Pils':{
  trinken:'Ich bin jetzt ein echter Mann, selbst als Frau, aber eine Info habe ich immer noch nicht.',
  essen:'Nur echte Männer (selbst als Frau) können Störtebeker Pils essen! Merk Dir DAS!',
  kussen:'Die Flasche ist zu männlich. Sie kann nicht sagen, dass sie mich liebt!'
 },
 'Vita Cola':{
  trinken:'Spritzig, urst lecker, aber keine Info.',
  essen:'Als der Kellner das sieht, gibt es mir ein Vita-Cola Eis aus dem Kühlschrank. Urst lecker!',
  kussen:'Diese Cola sollte man häufiger küssen.'
 }
};
function levelSelect(){
 open('Level auswählen');
 for(const place of ['bar','koeln','hh','rb','hhkai','end','secret']){
  button(body,places[place][1],()=>{
   state.unlocked.add(place);
   if(place==='end'||place==='secret'){state.unlocked.add('hhkai');state.clues.add('paid');}
   travel(place);
  });
 }
}
function barBottleShelf(){
 open('Flaschen am Tresen');
 const shelf=node('div','',body);shelf.className='bottle-shelf';
 const image=node('img','',shelf);image.src='assets/bar_1.webp';image.alt='Vier Flaschen auf dem Tresen';
 for(const [label,name,rect] of [
  ['Whisky','Pilz Whisky',[14,61,11,30]],
  ['Absinth','Absinth',[27,52,8,39]],
  ['Bier','Störtebeker Pils',[39,58,8,33]],
  ['Cola','Vita Cola',[49,60,8,31]]
 ]) hot(label,rect,()=>bottle(name),undefined,shelf);
}
function bottle(name){
 open(name);
 const form=node('form','',body);
 const label=node('label','Was willst du mit der Flasche machen?',form);
 const input=node('input','',label);input.required=true;input.autocomplete='off';
 const submit=node('button','Versuchen',form);submit.type='submit';
 const reply=node('p','',form);reply.setAttribute('role','status');
 form.onsubmit=e=>{
  e.preventDefault();
  const action=normalize(input.value);
  if(name==='Vita Cola'&&action==='mufuti'){levelSelect();return;}
  const reactions=bottleReactions[name];
  if(name==='Absinth'&&action==='kussen'){
   if(!state.clues.has('bottle-tip')){
    reply.textContent='Sie liebt mich nicht, sie liebt mich einfach nicht!';
    input.select();return;
   }
   find('note');const first=body.firstElementChild;
   const reaction=node('p',reactions.kussen);body.insertBefore(reaction,first);
   return;
  }
  reply.textContent=Object.hasOwn(reactions,action)?reactions[action]:'Das klappt mit der Flasche nicht. Versuch ein anderes Verb.';
  input.select();
 };
 button(body,'Zurück zu den Flaschen',barBottleShelf);
 input.focus();
}
function menu(){
 open('Getränkekarte');
 for(const [name,description] of [
 ['Pilz Whisky','Alex Pilz hat diesem Whisky seinen Namen gegeben. Er kommt aus Norddeutschland und wird in kleinen Mengen von Hand gemacht. Jede Flasche hat ihre eigene Nummer. Die Schotten dürfen gern mal probieren.'],
 ['Absinth','Man nennt mich die „Grüne Fee“. Ich schmecke nach Wermut, Anis und Fenchel. Früher war ich bei Künstlern in Paris beliebt. In manchen Ländern war ich sogar verboten. Manche Leute sagen, dass man blind wird, wenn man mich trinkt. Viel Glück beim Genuss!'],
 ['Störtebeker Bier','Ein Pils, das keine Beschreibung braucht. Echte Männer trinken Störtebeker, tolle Frauen trinken Störtebeker und die Kinder trinken Störtebekers Malzbier. Die Familie ist Störtebeker. Wir sind alle Teil der Crew. Nordisch derbe!'],
 ['Vita Cola','Die DDR-Cola. Vita Cola gibt es seit 1958. Sie kommt aus Ostdeutschland und schmeckt nach Cola mit Zitrone. Frisch, spritzig und lecker! Im Osten sagt man: Nu, das schmeckt! Der Westen darf auch trinken! Prost, mein Gutster!']]){
 node('h3',name,body);node('p',description,body);}
}
function lore(){
 speak('lore','Lore_1',state.clues.has('diary')?()=>speak('lore','Lore_2',()=>find('advert'),'Werbezettel ansehen'):undefined,'Tagebuch zeigen');
}
function sto(){
 speak('sto','St_1',state.clues.has('poker')?()=>speak('sto','St_2',()=>find('mountain'),'Zettel ansehen'):undefined,'Pokerzettel zeigen');
}
function unlockRock(){
 if(!state.clues.has('heard-Lore_1')){message('Loreleyfelsen','Hört euch zuerst Loreleys Aussage an.');return;}
 message('Nebel am Rhein','Nebel zieht auf. Wie heißt der Felsen, auf dem Loreley zu Hause ist?');
 dialog.classList.add('fog-window');
 scene.classList.add('fog');
 ask(['Name des Felsens'],([name])=>['loreleyfelsen','loreleyfels'].includes(name),()=>{
  state.clues.add('rock');scene.classList.remove('fog');dialog.classList.remove('fog-window');
  updateQuest();
  message('Loreleyfelsen','Der Nebel lichtet sich. Jetzt könnt ihr nach dem Tagebuch suchen.');
 });
}
dialog.addEventListener('close',()=>{scene.classList.remove('fog');dialog.classList.remove('fog-window');});
function loreLock(){
 if(state.clues.has('lore-lock')){find('diary');return;}
 if(!state.clues.has('lock-tip')){message('Das Kölner Schloss','X. Mac kennt das Schloss. Fragt ihn nach einem Hinweis.');return;}
 open('Das Kölner Schloss');
 button(body,'X. Macs Hinweis anhören',()=>speak('fremder','XM/XM_K_Hinweis'));
 const lock=node('div','',body);lock.className='symbol-lock';
 const art=node('img','',lock);art.src='assets/k_puzz.webp';art.alt='Kölschglas links, Kölner Dom in der Mitte, Stadtwappen rechts';
 const counts=[0,0,0];
 ['Kölsch','Dom','Wappen'].forEach((name,i)=>{
  const tile=button(lock,'0',()=>{
   playLockClick();
   counts[i]=(counts[i]+1)%5;tile.textContent=counts[i];
   tile.setAttribute('aria-label',name+': '+counts[i]);
  },'symbol-wheel');
  tile.style.left=(23.5+i*26.5)+'%';
  tile.setAttribute('aria-label',name+': 0');
 });
 const feedback=node('p','',body);feedback.setAttribute('role','status');
 button(body,'Schloss prüfen',()=>{
  if(counts[0]===3&&counts[1]===1&&counts[2]===3){
   playSuccessSound('lock');state.clues.add('lore-lock');
   find('diary');
  }else feedback.textContent='Das Schloss bleibt zu. Prüft die Notiz und zählt die Kronen.';
 });
}
const warehouse=[
 '#########','#.......#','#..#....#','#.......#','#....#..#','#.......#','#########'
];
const barrelColors=['blau','gruen','gelb'];
const dockColors=['gruen','gelb','blau'];
const dockCells=[24,20,50];
const warehouseStart={player:46,barrels:[30,33,40]};
function warehousePuzzle(){
 if(state.clues.has('poker')){find('poker');return;}
 if(!state.clues.has('loading-plan')){message('Fässer','Ich weiß noch nicht, wohin die Fässer sollen. Fragt den Fremden.');return;}
 open('Hafenlager · Fässer verladen');
 dialog.classList.add('warehouse-window');
 const room=node('div','',body);room.className='warehouse-room';
 const grid=node('div','',room);grid.className='warehouse';grid.setAttribute('role','img');
 const panel=node('div','',room);panel.className='warehouse-panel';
 node('p','Schiebt jedes Fass auf seinen Ladeplatz.',panel);
 const plan=node('audio','',panel);plan.controls=true;plan.src='audio/'+xmClip(xmStations.hh,7)+'.mp3';plan.setAttribute('aria-label','X. Macs Ladeplan');
 const music=new Audio('audio/Soko.mp3');
 warehouseMusic=music;music.loop=true;music.volume=.18;
 function updateMusic(){
  if(warehouseMusic!==music)return;
  if(warehouseMuted||(!plan.paused&&!plan.ended))music.pause();
  else music.play().catch(()=>{});
 }
 const mute=button(panel,'Lagermusik aus',()=>{
  warehouseMuted=!warehouseMuted;
  mute.textContent=warehouseMuted?'Lagermusik an':'Lagermusik aus';
  updateMusic();
 });
 if(warehouseMuted)mute.textContent='Lagermusik an';
 for(const event of ['play','pause','ended'])plan.addEventListener(event,updateMusic);
 updateMusic();
 let position=warehouseStart;
 const history=[];
 const floor=warehouse.join('');
 const controls=node('div','',panel);controls.className='warehouse-controls';
 const moves=node('p','',panel);moves.setAttribute('role','status');
 function draw(){
  grid.replaceChildren();
  for(let i=0;i<floor.length;i++){
   const cell=node('div','',grid);cell.className=floor[i]==='#'?'warehouse-wall':'warehouse-floor';
   const dock=dockCells.indexOf(i), barrel=position.barrels.indexOf(i);
   if(dock>=0){
    const marker=node('span',['GR','GE','BL'][dock],cell);
    marker.className='dock '+dockColors[dock];
   }
   if(barrel>=0){
    const cask=node('span','',cell);
    node('b',['BL','GR','GE'][barrel],cask);
    cask.className='cask '+barrelColors[barrel];
    if(position.barrels[barrel]===dockCells[barrel])cask.classList.add('placed');
   }
   if(position.player===i)node('span','',cell).className='dockhand';
  }
  const loaded=position.barrels.filter((cell,i)=>cell===dockCells[i]).length;
  moves.textContent=loaded+' von 3 richtig · '+history.length+' Züge';
  grid.setAttribute('aria-label','Hafenlager. '+moves.textContent);
 }
 function step(delta){
  const next=position.player+delta;
  if(floor[next]!=='.')return;
  const barrels=[...position.barrels], index=barrels.indexOf(next);
  if(index>=0){
   const after=next+delta;
   if(floor[after]!=='.'||barrels.includes(after))return;
   barrels[index]=after;
   playLockClick(true);
  }
  history.push(position);position={player:next,barrels};draw();
  if(barrels.every((cell,i)=>cell===dockCells[i])){playSuccessSound('beer');find('poker');}
 }
 for(const [label,delta] of [['↑ Hoch',-9],['← Links',-1],['↓ Runter',9],['→ Rechts',1]])button(controls,label,()=>step(delta));
 button(controls,'Zug zurück',()=>{if(history.length){position=history.pop();draw();}});
 button(controls,'Neu starten',()=>{history.length=0;position=warehouseStart;draw();});
 dialog.onkeydown=e=>{
  const delta={ArrowUp:-9,ArrowLeft:-1,ArrowDown:9,ArrowRight:1}[e.key];
  if(delta===undefined)return;
  e.preventDefault();step(delta);
 };
 draw();
}
let lockAudio;
const successSounds={
 ticket:[['triangle',1050,650,0,.035,.12],['sine',1568,1568,.035,.24,.18],['sine',2093,2093,.07,.21,.09]],
 lock:[['square',270,90,0,.055,.12],['triangle',140,55,.018,.11,.16]],
 beer:[['sine',120,610,0,.07,.22],['triangle',470,180,.025,.10,.12],['sine',1600,590,.065,.13,.035]]
};
function playSuccessSound(name){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  lockAudio??=new Context();
  const play=()=>{
   const now=lockAudio.currentTime;
   for(const [wave,from,to,delay,length,volume] of successSounds[name]){
    const tone=lockAudio.createOscillator(),level=lockAudio.createGain(),start=now+delay;
    tone.type=wave;
    tone.frequency.setValueAtTime(from,start);
    tone.frequency.exponentialRampToValueAtTime(to,start+length);
    level.gain.setValueAtTime(.001,start);
    level.gain.linearRampToValueAtTime(volume,start+.005);
    level.gain.exponentialRampToValueAtTime(.001,start+length);
    tone.connect(level).connect(lockAudio.destination);
    tone.start(start);tone.stop(start+length+.005);
    tone.onended=()=>{tone.disconnect();level.disconnect();};
   }
  };
  if(lockAudio.state==='running')play();else lockAudio.resume().then(play).catch(()=>{});
 }catch{/* Die Freischaltung funktioniert auch ohne Ton. */}
}

function playLockClick(wood=false){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  lockAudio??=new Context();
  const play=()=>{
   const now=lockAudio.currentTime, tick=lockAudio.createOscillator(), level=lockAudio.createGain();
   tick.type='triangle';
   tick.frequency.setValueAtTime(wood?220:1150,now);
   tick.frequency.exponentialRampToValueAtTime(wood?75:240,now+.032);
   level.gain.setValueAtTime(.14,now);
   level.gain.exponentialRampToValueAtTime(.001,now+.045);
   tick.connect(level).connect(lockAudio.destination);
   tick.start(now);tick.stop(now+.05);
   tick.onended=()=>{tick.disconnect();level.disconnect();};
  };
  if(lockAudio.state==='running')play();else lockAudio.resume().then(play).catch(()=>{});
 }catch{/* Das Schloss bleibt ohne Ton bedienbar. */}
}
function playJingle(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  const context=new Context();
  context.resume().then(()=>{
   [523.25,659.25,783.99,1046.5].forEach((pitch,i)=>{
    const note=context.createOscillator(), volume=context.createGain(), time=context.currentTime+i*.105;
    note.type='triangle';note.frequency.value=pitch;volume.gain.setValueAtTime(.11,time);
    volume.gain.exponentialRampToValueAtTime(.001,time+.25);
    note.connect(volume).connect(context.destination);note.start(time);note.stop(time+.26);
   });
   setTimeout(()=>context.close(),850);
  }).catch(()=>context.close());
 }catch{/* Die Kiste öffnet sich auch ohne Jingle. */}
}
function revealTongue(){
 state.clues.add('tongue');playJingle();
 open('Die Goldene Zunge gefunden!');
 const reward=node('img','',body);reward.className='tongue-reward';reward.src='assets/goldene-zunge.svg';reward.alt='Goldene Zunge';
 button(body,'Weiter',()=>speak('rub','Ruebe_2',sentences,'Fall rekonstruieren'));
}
function chest(){
 if(state.clues.has('tongue')){speak('rub','Ruebe_2',sentences,'Fall rekonstruieren');return;}
 if(!state.clues.has('heard-Ruebe_1')){message('Kiste','Hört euch zuerst Rübezahls Aussage an.');return;}

 message('Kiste','Wie heißt das Zauberwort? Es ist nicht „Bitte“.');
 const d=node('details','',body);node('summary','Tipp ansehen',d);node('p','In einer Sage aus Hameln spielt ein Mann Flöte und fängt damit Ratten. Wie nennt man ihn?',d);
 ask(['Zauberwort'],([word])=>word==='rattenfanger',()=>{
 revealTongue();
 });
}
const rounds=[
 ['Zuerst',['stiehlt','Loreley','Richard','die Goldene Zunge.'],['verkauft','Störtebeker','den goldenen Pantoffel.']],
 ['Danach',['nimmt','Störtebeker','die Zunge','aus Loreleys Zimmer.'],['holt','Rübezahl','den Zettel']],
 ['Beim Poker',['gewinnt','Rübezahl','die Zunge','gegen Störtebeker.'],['verliert','Loreley','den Schiffsplatz']],
 ['Am Ende',['liegt','die Zunge','in einer Kiste','im Riesengebirge.'],['verschwindet','der Zettel','in einem Fass']]
];
const reconstructionOrders=new Map();
function reconstructionOrder(round,count){
 if(!reconstructionOrders.has(round)){
  const order=Array.from({length:count},(_,i)=>i);
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [order[i],order[j]]=[order[j],order[i]];
  }
  reconstructionOrders.set(round,order);
 }
 return reconstructionOrders.get(round);
}
function sentences(){
 if(state.sentence===rounds.length){state.unlocked.add('hhkai');travel('hhkai');return;}
 const [start,solution,decoys]=rounds[state.sentence];
 const words=[...solution,...decoys],order=reconstructionOrder(state.sentence,words.length),selected=[];
 open('Satz '+(state.sentence+1)+' von '+rounds.length);
 node('p',start+' …',body);
 const slots=node('div','',body), pool=node('div','',body);slots.className='tiles slots';pool.className='tiles';
 const feedback=node('p','',body);feedback.setAttribute('role','status');
 function draw(){slots.replaceChildren();pool.replaceChildren();feedback.textContent='';
 for(const id of selected)button(slots,words[id],()=>{selected.splice(selected.indexOf(id),1);draw();});
 for(const id of order)if(!selected.includes(id))button(pool,words[id],()=>{selected.push(id);draw();});
 }
 draw();button(body,'Satz prüfen',()=>{
 if(selected.length===solution.length&&selected.every((id,i)=>id===i)){state.sentence++;sentences();}
 else feedback.textContent='Prüft, welche Bausteine zur Geschichte passen und wie der Satz weitergeht.';
 });
}
function kai(){
 if(state.clues.has('paid')){
  speak('kai','Kai_2',()=>{
   message('Eine letzte Frage','Was heißt „Leichenschmaus“ auf Chinesisch?');
   ask(['Antwort in Pinyin'],([answer])=>answer==='sangyan',()=>travel('secret'));
  },'Zum Leichenschmaus');
  return;
 }
 speak('kai','Kai_1',()=>{state.clues.add('paid');travel('end');},'Richards Nachricht öffnen');
 const recap=node('img','',body);recap.className='poster';recap.src='assets/kai-rueckblick.webp';
 recap.alt='Störte wartet am Kai. Das Deck ist leer. Der Käpt’n legt Störte die Hand auf die Schulter.';
}
function kaiDoor(){
 open('X. Mac');
 node('p','Ach. Ihr schon wieder.',body);
 ask(['Welche Brötchen lieben wir in Hamburg?'],([answer])=>answer==='fischbrotchen',()=>travel('buffet'));
}
const briefingText=[
 'Hört mir gut zu. Richard von Roggenfänger hat seine Goldene Zunge verloren. Ihr zwei findet sie und bringt sie ihm zurück.',
 'Richard wartet in der Aloha-Bar am Hamburger Hafen. Sprecht zuerst mit ihm. Dann hört euch an, was die Leute gesehen haben. Wenn ihr eine Spur findet, sagt Richard Bescheid. Er bezahlt die Fahrkarten.',
 'Wenn ihr gar nicht weiterkommt, ruft mich an. Aber erst denkt ihr selber nach. Die ganze Familie zählt auf euch zwei!'
];
const introPages=[
 `我们是李丽丽和李磊磊，来自一个中国冒险家家庭。现在，我们和妈妈住在德国。爸爸以前说，在这里可以接到很多任务，赚不少钱。

爸爸在世界各地冒险时，经常打电话向妈妈求助。可是一年前，他失踪了。我们一直没有他的消息，家里的钱也越来越少。

现在，轮到我们接任务了！可我们的德语还不太好。请帮帮我们吧——我们可不想又一天三顿吃方便面！`,
 `理查德·冯·罗根芬格尔先生正在 Aloha 酒吧等我们。他丢了一件非常重要的东西。

如果我们帮他找回来，就能得到一百万欧元！

先点击理查德，了解任务。然后听人物对话、寻找线索。听不懂时，可以重听，也可以点击带下划线的词语查看中文解释。

准备好了吗？`
];
function briefing(page=0){
 titleMusic?.pause();
 open('李丽丽和李磊磊 · 第一个任务');
 dialog.classList.add('intro-window');
 const card=node('div','',body);card.className='intro-card';
 const art=node('img','',card);art.src='assets/einleitung-aloha.webp';art.alt='Lili und Leilei in der Aloha-Bar';
 const text=node('div',introPages[page],card);text.className='intro-text';text.lang='zh-CN';
 if(!introAudio){
  introAudio=node('audio','');
  introAudio.src='audio/Title_Card.mp3';introAudio.controls=true;
  introAudio.setAttribute('aria-label','介绍朗读');
  introAudio.play().catch(()=>{});
 }
 body.append(introAudio);
 if(page===0)button(body,'继续 →',()=>briefing(1));
 else{
  button(body,'← 返回',()=>briefing(0));
  button(body,'进入酒吧，寻找理查德',()=>travel('bar'));
 }
}
const translatedTexts=new Set();
function mamaTranslation(key,text,parent){
 if(translatedTexts.has(key)){
  const result=node('p',text,parent);result.lang='zh-CN';return;
 }
 const control=button(parent,'妈妈翻译 · '+(3-translatedTexts.size)+'/3',()=>{
  if(!translatedTexts.has(key)&&translatedTexts.size>=3){
   node('p','今天已经翻译三次了。请试着自己理解，或使用词语提示。',parent);control.disabled=true;return;
  }
  translatedTexts.add(key);
  const art=node('img','',parent);art.src='assets/mama-uebersetzung.webp';art.className='poster';art.alt='Mama schreibt Kalligrafie und schaut die beiden streng an.';
  const voice=node('audio','',parent);voice.controls=true;voice.src='audio/Mama_Setz.mp3';voice.play().catch(()=>{});
  node('p','哎呀！妈妈来翻译。',parent);
  const result=node('p',text,parent);result.lang='zh-CN';
  control.disabled=true;
 });
}
function placeCleared(place){
 const next={bar:'koeln',koeln:'hh',hh:'rb',rb:'hhkai'};
 if(place==='buffet')return state.clues.has('heard-HH_Schmaus');
 return next[place]?state.unlocked.has(next[place]):state.clues.has('paid');
}
function hearingArchive(parent){
 node('p','Gehörte Aufnahmen könnt ihr noch einmal abspielen. Die vollständigen Protokolle werden nach Abschluss des jeweiligen Schauplatzes freigeschaltet.',parent);
 const hint=node('p','可以重听已听过的录音。完成该地点的调查后，才能阅读完整的听力文字。',parent);
 hint.lang='zh-CN';
 const available=Object.entries(hearingScripts).filter(([clip,[place]])=>
  state.clues.has('heard-'+clip)||placeCleared(place)
 );
 if(!available.length)node('p','Hier erscheinen eure Aufnahmen, sobald ihr ein Gespräch zu Ende gehört habt.',parent);
 const notesShown=new Set();
 for(const [clip,[place,title,text,zh]] of available){
  const section=node('section','',parent);section.className='phone-recording';
  const titleWithPlace=(places[place]||dinnerScenes[place])[1]+' · '+title;
  node('h3',titleWithPlace,section);
  const audio=node('audio','',section);
  audio.src='audio/'+clip+'.mp3';
  audio.controls=true;
  audio.preload='none';
  audio.setAttribute('aria-label',titleWithPlace);
  if(notePrompts[place]&&!notesShown.has(place)){
   notesShown.add(place);
   const label=node('label','Eigene Notiz zum Ort',section);
   const notes=node('textarea','',label);
   notes.rows=2;
   notes.value=caseNotes[place]||'';
   notes.addEventListener('input',()=>{caseNotes[place]=notes.value;});
  }
  if(placeCleared(place)){
   const transcript=node('details','',section);
   node('summary','Vollständiges Protokoll · 完整听力文字',transcript);
   helpedParagraph(text,transcript);
   mamaTranslation(clip,zh,transcript);
  }else{
   node('p','Protokoll nach Abschluss des Schauplatzes verfügbar.',section);
  }
 }
}
const creatorPreview=window.parent!==window&&new URLSearchParams(location.search).get('creator')==='preview';
const saveKey=creatorPreview?'sagensandiego-creator-preview-v1':'sagensandiego-save-v1';
function saveGame(status){
 status.replaceChildren();
 try{
  localStorage.setItem(saveKey,JSON.stringify({
   version:1,state:{...state,show:false,unlocked:[...state.unlocked],clues:[...state.clues],dossiers:[...state.dossiers]},
   notes:caseNotes,quiz:[...strangerProgress],pages:[...readingPages],marks:[...readingMarks],greeted:mamaGreeted,translated:[...translatedTexts]
  }));
  node('p','Gespeichert. Der Spielstand liegt in diesem Browser. 已保存。',status);
 }catch{node('p','Speichern fehlgeschlagen. 请检查浏览器的存储设置。',status);}
}
function loadGame(status){
 status.replaceChildren();
 node('p','Aktueller ungespeicherter Fortschritt wird ersetzt. 当前未保存的进度将被替换。',status);
 button(status,'Laden · 读取',()=>{
  try{
   const saved=JSON.parse(localStorage.getItem(saveKey));
   if(saved?.version!==1||!saved.state||!Array.isArray(saved.state.clues)||!Array.isArray(saved.state.unlocked)||!Array.isArray(saved.state.dossiers))throw Error();
   if(!Object.hasOwn(places,saved.state.place)&&!Object.hasOwn(dinnerScenes,saved.state.place))throw Error();
   const restored={...saved.state,show:false,alohaVisited:saved.state.alohaVisited===true,unlocked:new Set(saved.state.unlocked),clues:new Set(saved.state.clues),dossiers:new Set(saved.state.dossiers)};
   Object.assign(state,restored);
   for(const key of Object.keys(caseNotes))delete caseNotes[key];
   Object.assign(caseNotes,saved.notes||{});
   for(const [target,entries] of [[strangerProgress,saved.quiz],[readingPages,saved.pages]]){target.clear();for(const [key,value] of entries||[])target.set(key,value);}
   readingMarks.clear();for(const mark of saved.marks||[])readingMarks.add(mark);
   translatedTexts.clear();for(const key of saved.translated||[])translatedTexts.add(key);
   mamaGreeted=!!saved.greeted;
   scene.classList.remove('show');
   travel(state.place);
  }catch{status.replaceChildren();node('p','Kein gültiger Spielstand. 没有找到可用的存档。',status);}
 });
}
function saveApp(parent){
 const controls=node('div','',parent);controls.className='reading-tools';
 const status=node('div','',parent);status.setAttribute('aria-live','polite');
 const save=button(controls,'Speichern',()=>saveGame(status));
 save.disabled=state.place==='title';
 button(controls,'Laden',()=>loadGame(status));
}
function contacts(parent){
 const richardContact=button(parent,'Richard',()=>richard(true));
 richardContact.disabled=!state.clues.has('notebook');
 if(richardContact.disabled)node('p','Richard erscheint hier, sobald ihr ihn in der Bar getroffen habt.',parent);
 button(parent,'Hilfe, Mama!',mamaMenu);
}
function helpChinese(parent){
 for(const [title,text] of [
 ['游戏目标','找回理查德的金舌头。听人物对话，阅读线索，推理谁拿走了舌头，以及这个人现在在哪里。'],
 ['Richard（理查德）','找到线索后，在 Nuckel 的联系人里联系 Richard。输入嫌疑人的名字和所在地。答案正确后，他会支付车票，并解锁地图上的新地点。'],
 ['Karte（地图）','前往已解锁的地点。问号表示地点尚未解锁。'],
 ['Akte（调查档案）','重新查看已经找到的线索，确认目前的任务。'],
 ['Dossier（人物档案）','查看已发现人物的背景信息。'],
 ['X. Mac','先阅读当地材料，再听问题并输入答案。五道题中至少答对三道，即可获得谜题提示。'],
 ['Hilfe, Mama!（向妈妈求助）','选择遇到困难的主题，听妈妈的提示。'],
 ['Notizbuch（笔记本）','按地点记录听到、读到的线索。关键词即可。地点上方的问题帮助你思考。'],
 ['听力记录与妈妈翻译','录音听完后可以在手机里重听。完成该地点的调查后，才能阅读完整的听力文字和使用录音翻译。线索卡片也可翻译，每局共三次，已翻译的内容可以再次查看。'],
 ['操作与保存','按空格或点击 Klickstellen zeigen 查看可点击的物品。音频可以暂停和重听。在 Nuckel 的 Spielstand 中保存或读取。存档保存在当前设备的当前浏览器中。']
 ]){node('h3',title,parent);node('p',text,parent);}
}
function updateQuest(){
 refreshSceneHotspots?.();
 if(['title','end','secret'].includes(state.place)||Object.hasOwn(dinnerScenes,state.place))return;
 let de=currentObjective(),zh='听对话，阅读线索，并在笔记本中记录。';
 const route=tickets[state.place];
 if(route&&state.unlocked.has(route[3])){zh='打开地图，前往新解锁的地点。';}
 else if(route&&state.clues.has(route[0])){de='Informiert Richard. Nennt die verdächtige Person und ihren Aufenthaltsort.';zh='查看人物档案，然后告诉理查德：嫌疑人是谁？在哪里？';}
 else if(state.place==='bar'){
  if(!state.clues.has('notebook')){de='Sprecht zuerst mit Richard.';zh='先点击理查德，了解任务。';}
  else if(!state.clues.has('heard-Wirtin_1'))zh='听听女店主看到了什么。';
  else zh='向 X. Mac 询问线索。可打开 Nuckel 里的 Märchenonkel 阅读童话，帮助回答问题。';
 }else if(state.place==='koeln')zh='听罗蕾莱的证词。向 Reiseleiterin 查阅科隆资料，向 X. Mac 询问锁的提示。';
 else if(state.place==='hh')zh='听施特尔特贝克的证词。查阅港口公告，向 X. Mac 询问木桶的提示。';
 else if(state.place==='rb')zh='听吕贝察尔的线索，打开箱子，再把故事按顺序排列。';
 else if(state.place==='hhkai')zh='和码头上的男子交谈。';
 statusLine.textContent=de+'\n'+zh;
}
function sagas(parent){
 for(const [name,text] of [
 ['罗蕾莱 Loreley','传说中，罗蕾莱坐在莱茵河边高高的岩石上，梳着金色长发，唱着动听的歌。船夫听得入迷，不再注意危险的河道，船便撞上礁石。现实中的罗蕾莱岩位于莱茵河谷，河道狭窄，水流复杂。'],
 ['施特尔特贝克 Störtebeker','克劳斯·施特尔特贝克是与北德海盗故事密切相关的人物。传说他请求刽子手：如果自己被砍头后还能走过船员面前，就释放那些船员。他走过了几个人，却被绊倒。传说中，船员最终仍未获救。这些细节属于传说，不能全部当作已证实的历史。'],
 ['吕贝察尔 Rübezahl','吕贝察尔是巨人山脉的山灵。巨人山脉位于今天捷克和波兰之间。他能改变外形、使用魔法，有时帮助穷人，也会惩罚贪婪和不诚实的人。在捷克语中，他叫 Krakonoš。'],
 ['关于本游戏','金舌头、理查德、扑克牌赌局及人物之间的联系是本游戏创作的故事。它们把不同传说人物放进同一个案件。']
 ]){node('h3',name,parent);const paragraph=node('p',text,parent);paragraph.lang='zh-CN';}
}
const sceneScripts={
 'bar-counter':()=>{state.alohaVisited=true;},
 richard:()=>richard(),
 loreley:lore,
 'loreley-rock':unlockRock,
 'loreley-lock':loreLock,
 stoertebeker:sto,
 warehouse:warehousePuzzle,
 'rat-chest':chest,
 kai,
 'kai-door':kaiDoor
};
const sceneViews={'bottle-shelf':barBottleShelf,'drinks-menu':menu};
const hotspotActions={
 script:({id})=>sceneScripts[id](),
 dialogue:({speaker,clip})=>speak(speaker,clip),
 quiz:({station})=>meetXm(station),
 read:({station})=>xmBook(xmStations[station]),
 view:({id})=>sceneViews[id]()
};
function render(){
 walkingSceneView?.dispose();walkingSceneView=undefined;refreshSceneHotspots=undefined;
 const [file,name]=dinnerScenes[state.place]||places[state.place];scene.replaceChildren();tools.replaceChildren();statusLine.textContent=name;
 updateQuest();
 document.querySelector('#command-bar').hidden=state.place==='title';
 if(state.place==='title'){
  button(tools,'游戏帮助',()=>showNuckel('help'));
  button(tools,'Laden · 读取',()=>showNuckel('save'));
 }
 const walkingScene=Object.hasOwn(walkingScenes,state.place)?walkingScenes[state.place]:null;
 const hotspots=walkingScene?.hotspots;
 clearSceneAction();
 let img;
 if(walkingScene){
  const resume=walkingScene.resume;
  const startAt=resume&&(state[resume.visited]||state.clues.has(resume.clue))?resume.position:undefined;
  walkingSceneView=mountWalkingScene(scene,walkingScene,{startAt,onGround:clearSceneAction});
  refreshSceneHotspots=mountSceneHotspots(hotspots,{
   addHotspot:hot,describe:sceneAction,go:walkingSceneView.go,
   canInteract:()=>!dialog.open,hasClue:clue=>state.clues.has(clue),actions:hotspotActions,
   addShortcut:(label,action)=>button(tools,label,action)
  });
 }else{
  img=node('img','',scene);img.src='assets/'+file+'.webp';img.alt=name;
 }
 if(Object.hasOwn(dinnerScenes,state.place)){
  img.style.objectFit='contain';
  renderDinner(state.place);
  return;
 }
 if(state.place==='title'){
  button(scene,'Spiel starten',()=>briefing(0),'start');
  const credit=node('small','von Samuel Sadiq',scene);
  credit.style.cssText='position:absolute;right:1rem;top:1rem;background:#17131d;color:#fff;padding:.25rem .5rem';
  const music=new Audio('audio/Titel.mp3');
  titleMusic=music;music.volume=.45;
  const control=button(tools,'Titelmusik abspielen',()=>{
   if(music.paused){
    if(music.ended)music.currentTime=0;
    music.play().catch(()=>{});
   }else music.pause();
  });
  for(const event of ['play','pause','ended'])music.addEventListener(event,()=>{
   control.textContent=music.paused?'Titelmusik abspielen':'Titelmusik pausieren';
  });
  music.play().catch(()=>{});
  return;
 }
 if(['end','secret'].includes(state.place)){
  if(state.place==='end')button(tools,'Mit Richard essen gehen',()=>dinner('richard'));
  button(scene,'Zurück zum Richtplatz',()=>travel('hhkai'),'start');button(tools,'Spiel beenden',endGame);return;}
 button(tools,'Klickstellen zeigen',toggle);
 if(state.place==='hhkai'&&state.clues.has('paid'))button(tools,'Abspann',()=>travel('end'));
}
function toggle(){state.show=!state.show;scene.classList.toggle('show',state.show);}
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!dialog.open&&!e.target.closest('button,input,textarea,select,a,[contenteditable]')&& !['title','end','secret'].includes(state.place)&&!Object.hasOwn(dinnerScenes,state.place)){e.preventDefault();toggle();}});
const showNuckel=attachPixelPhone(document.querySelector('#phone-button'),dialog,body,open,[
 ['map','Karte',map],
 ['case','Akte',archive],
 ['contacts','Kontakte',contacts],
 ['audio','Hörarchiv',hearingArchive],
 ['dossier','Dossier',dossier],
 ['fairy','Märchenonkel',parent=>xmBook(xmStations.bar,parent)],
 ['stories','Sagen',sagas],
 ['save','Spielstand',saveApp],
 ['help','Hilfe',helpChinese]
]);
if(creatorPreview){
 window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.data?.type!=='redux-preview')return;
  const {id,scene:preview}=event.data;
  if(!Object.hasOwn(walkingScenes,id)||validateScene(preview).length)return;
  walkingScenes[id]=preview;
  const route=['bar','koeln','hh','rb','hhkai'];
  route.slice(0,route.indexOf(id)+1).forEach(place=>state.unlocked.add(place));
  if(id!=='bar')state.clues.add('notebook');
  travel(id);
  event.source.postMessage({type:'redux-preview-ready'},'*');
 });
}
render();
