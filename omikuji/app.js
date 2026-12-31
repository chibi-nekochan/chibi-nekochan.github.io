import {config} from './config.js';
import {shareSettings,formatShareText} from './share-settings.js';
import {appendPhrases,wrapJapanese} from './text-layout.js';
import {installFestiveBackground} from './festive-theme.js';
import {paintFortuneCard} from './fortune-card.js';
import {createSoundPreference,effectiveSoundEnabled,applyVideoSound} from './sound-control.js';
try{installFestiveBackground();}catch{/* CSSベースの背景にフォールバック */}
import {dayKey,normalize,canDraw,draw,markShared,retriesLeft,emptyDay} from './engine.js';
import {isDevHash,verifyPasscode,validOverrides,defaultWeights,activeConfig} from './dev-tools.js';
const app = document.querySelector('#app');
const dialog = document.querySelector('#share-dialog');
const saveImage = document.querySelector('#save-image');
const openX = document.querySelector('#open-x');
const soundToggle=document.querySelector('#sound-toggle');
const soundIcon=document.querySelector('#sound-icon');
const soundLabel=document.querySelector('#sound-label');
let soundStorage;try{soundStorage=window.localStorage;}catch{}
const soundPreference=createSoundPreference(soundStorage,config.cookieName+'_audio');
const today = ()=>dayKey(new Date(),config.timeZone);
let inMemory;
function readState(){
  let raw;
  try{
    const value=document.cookie.split('; ').find(s=>s.startsWith(config.cookieName+'='));
    if(value)raw=JSON.parse(decodeURIComponent(value.slice(config.cookieName.length+1)));
  }catch{}
  return normalize(raw??inMemory,today(),config.maxRetries);
}
function writeState(state){
  inMemory=state;
  document.cookie=config.cookieName+'='+encodeURIComponent(JSON.stringify(state))+'; Path=/; Max-Age=172800; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
}
const lookupOutcome = record => config.outcomes.find(x=>x.id===record?.outcomeId) ?? {id:'unknown',label:'結果',detail:'結果データが更新されました。',advice:''};
const lookupEffect = record => config.effects.find(x=>x.id===record?.effectId) ?? config.effects[0];
function el(tag,cls,value){const node=document.createElement(tag);if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node;}
function button(label,handler,cls='button'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',handler);return b;}
function screen(){placeFloatingSound();const s=el('section','screen');app.replaceChildren(s);return s;}
function box(stage,record=null){
  const assembly=el('div','box-assembly');
  const body=el('div','box-body','みくじ');assembly.append(body);
  if(record){const stick=el('div','stick'); stick.append(el('span','stick-label',lookupOutcome(record).label)); assembly.append(stick);}
  stage.append(assembly);
}
let busy=false, drawTimer, revealTimer, shareBusy=false, previewUrl, shareContext, generation=0, activeVideo;
function updateSoundToggle(){
  const enabled=effectiveSoundEnabled(soundPreference,activeVideo);
  soundToggle.setAttribute('aria-pressed',String(enabled));
  soundIcon.textContent=enabled?'🔊':'🔇';
  soundLabel.textContent=enabled?'音声 ON':'音声 OFF';
}
function placeFloatingSound(){
  app.after(soundToggle);soundToggle.classList.add('floating');updateSoundToggle();
}
function placeResultSound(parent){
  const row=el('div','result-sound-row');
  soundToggle.classList.remove('floating');row.append(soundToggle);parent.append(row);updateSoundToggle();
}
soundToggle.addEventListener('click',event=>{
  event.stopPropagation();
  const enabled=!effectiveSoundEnabled(soundPreference,activeVideo);
  soundPreference.setEnabled(enabled);
  const video=activeVideo;
  if(video){
    applyVideoSound(video,enabled);
    // iOS等でもユーザー操作の中で再生を再確認。音声付きが拒否された場合は無音で継続する。
    if(enabled)video.play().catch(()=>{
      if(activeVideo!==video||video.muted)return;
      applyVideoSound(video,false);updateSoundToggle();video.play().catch(()=>{});
    });
  }
  updateSoundToggle();
});
function stopDrawPlayback(){
  clearTimeout(drawTimer);
  if(activeVideo){
    const video=activeVideo;activeVideo=null;
    video.onended=video.onerror=video.onplaying=video.onvolumechange=null;
    video.pause();video.removeAttribute('src');video.load();
  }
  updateSoundToggle();
}
function imageOrText(uri,cls,alt,fallback){
  if(!uri)return el('span','',fallback);
  const img=el('img',cls);img.src=uri;img.alt=alt;
  img.addEventListener('error',()=>img.replaceWith(el('span','',fallback)),{once:true});
  return img;
}
function title(){
  placeFloatingSound();
  clearTimeout(revealTimer);
  document.title=config.title;
  const b=button('',()=>{
    const state=readState();
    if(state.history.length) showResult(state);else startDraw();
  },'title-screen');
  if(config.titleImage){
    const frame=el('span','title-art-frame');
    const art=el('img','title-art');art.src=config.titleImage;art.alt=config.title+' — 巫女姿のちび猫ちゃん';art.width=1254;art.height=1254;art.fetchPriority='high';
    frame.append(art,el('span','start-cta',config.copy.start));
    b.setAttribute('aria-label',config.title+'：'+config.copy.start);
    b.append(frame);
  }else{
    b.append(el('h1','',config.title),el('p','hint',config.copy.start));
  }
  app.replaceChildren(b);
  window.scrollTo(0,0);
}
function startDraw(){
  if(busy)return;
  const state=readState(), next=draw(state,activeConfig(config,isDevHash(location.hash),readTestWeights()));
  if(!next){showResult(state);return;}
  busy=true;
  // 確定した結果を即時保存。更新しても同じ抽選を繰り返さない。
  writeState(next);
  const record=next.history.at(-1), effect=lookupEffect(record);
  const s=screen();
  window.scrollTo(0,0);
  const currentGeneration=generation;
  let completed=false, fallenBack=false;
  const isCurrent=()=>!completed && busy && generation===currentGeneration;
  const finish=()=>{
    if(!isCurrent())return;
    completed=true;stopDrawPlayback();showStick(record,next);
  };
  const fallback=()=>{
    if(!isCurrent()||fallenBack)return;
    fallenBack=true;stopDrawPlayback();
    s.classList.remove('video-screen');
    const stage=el('div','stage '+effect.id);stage.setAttribute('aria-hidden','true');box(stage);
    s.replaceChildren(el('h2','',config.copy.draw),stage,el('p','effect-label '+(effect.id==='rare'?'rare-text':''),effect.caption));
    drawTimer=setTimeout(finish,effect.fallbackDuration??1400);
  };
  if(!effect.video){fallback();return;}
  // 実際の動画終了イベントで棒の表示へ。読み込み失敗時は以前のCSS演出へ。
  s.classList.add('video-screen');
  const video=el('video','draw-video');
  video.setAttribute('playsinline','');video.playsInline=true;video.preload='auto';
  video.setAttribute('aria-label',effect.caption||'ちび猫ちゃんのおみくじ演出');
  if(effect.poster)video.poster=effect.poster;
  activeVideo=video;
  applyVideoSound(video,soundPreference.enabled);
  video.onvolumechange=()=>{if(activeVideo===video)updateSoundToggle();};
  updateSoundToggle();
  video.onended=finish;
  video.onerror=fallback;
  video.onplaying=()=>{
    if(!isCurrent()||activeVideo!==video)return;
    clearTimeout(drawTimer);
    // バッファ停止等でendedが発生しない場合も、抽選結果を必ず表示する。
    drawTimer=setTimeout(finish,Math.max(14000,effect.duration+10000));
  };
  s.append(el('h2','',config.copy.draw),video);
  video.src=effect.video;
  drawTimer=setTimeout(fallback,15000);
  // タップ直後に再生。保存した音声設定を適用し、自動再生制限時はミュートで再試行。
  video.play().catch(error=>{
    if(!isCurrent()||activeVideo!==video)return;
    if(error.name==='NotAllowedError'){
      applyVideoSound(video,false);updateSoundToggle();video.play().catch(fallback);
    }else fallback();
  });
}
function showStick(record,state){
  const s=screen(), stage=el('div','stage');box(stage,record);
  const next=()=>{if(!busy)return;clearTimeout(revealTimer);busy=false;showResult(readState());};
  s.append(el('h2','','おみくじが出たにゃ！'),stage,button(config.copy.reveal,next));
  // 棒を読める時間を確保し、タップでも進める。
  revealTimer=setTimeout(next,4000);
}
function showResult(state=readState()){
  if(!state.history.length){title();return;}
  const record=state.history.at(-1), outcome=lookupOutcome(record);
  const s=screen(), card=el('article','result-card');
  s.classList.add('result-screen');
  s.dataset.outcomeId=outcome.id;
  if(outcome.image && Array.isArray(outcome.fortunes)){
    const head=el('header','fortune-header');
    const brand=el('div','result-eyebrow');
    brand.append(imageOrText(config.logoImage,'fortune-logo',config.title,config.title));
    const resultLabel=el('h2','result-label');
    resultLabel.append(imageOrText(outcome.labelImage,'fortune-sticker',outcome.label,outcome.label));
    head.append(brand,resultLabel,appendPhrases(el('p','result-detail'),outcome.detail,outcome.detailPhrases));
    const body=el('div','fortune-body');
    const art=el('img','fortune-art');art.src=outcome.image;art.alt=outcome.label+'のちび猫ちゃん';art.width=1254;art.height=1254;
    const list=el('dl','fortune-list');
    config.fortuneCategories.forEach((name,index)=>{
      const row=el('div','fortune-row');
      row.append(el('dt','',name),appendPhrases(el('dd',''),outcome.fortunes[index],outcome.fortunePhrases?.[index]));
      list.append(row);
    });
    body.append(art,list);
    const lucky=el('div','lucky-item');
    lucky.append(el('span','lucky-caption','ラッキーアイテム'),appendPhrases(el('strong',''),outcome.lucky));
    card.append(head,body,lucky,el('p','fortune-credit',config.credit));
  }else{
    card.append(el('p','result-eyebrow','おみくじ結果'),el('h2','result-label',outcome.label),el('hr','result-rule'),el('p','result-detail',outcome.detail),el('p','result-advice',outcome.advice||''));
  }
  const actions=el('div','actions');
  let preparedFile;
  const share=button(config.copy.share,()=>shareResult(state,outcome,share,preparedFile),state.sharedToday?'button secondary':'button');share.id='share-button';share.disabled=true;
  // 先にPNGを準備し、Web Shareをユーザー操作から直ちに呼び出せるようにする。
  makeImage(outcome).then(file=>{preparedFile=file;share.disabled=shareBusy;}).catch(()=>{share.disabled=shareBusy;});
  const retry=button(config.copy.retry,startDraw,state.sharedToday&&canDraw(state,config.maxRetries)?'button':'button secondary');
  retry.disabled=!canDraw(state,config.maxRetries);
  const left=retriesLeft(state,config.maxRetries);
  const status=!left?'また明日、遊びにきてにゃ！':retry.disabled?'1回シェアすると、あと'+left+'回引けるにゃ！':'あと'+left+'回引けるにゃ！追加シェアは不要です。';
  if(state.sharedToday && !retry.disabled)actions.append(retry,share);else actions.append(share,retry);
  const count=el('div','counter');count.append(el('span','', '本日 '+state.history.length+' / '+(config.maxRetries+1)+'回'),el('span','','残り再抽選 '+left+'回'));
  const note=el('p','micro',status);
  s.append(card,count);placeResultSound(s);s.append(actions,note,button('タイトルに戻る',title,'text-button'));
}
function announcementURL(){
  return shareSettings.announcementUrl || (location.origin+location.pathname);
}
function wrapCanvas(ctx,text,maxWidth){return wrapJapanese(text,t=>ctx.measureText(t).width,maxWidth);}
function loadImage(uri){
  return new Promise((resolve,reject)=>{
    if(!uri){resolve(null);return;}
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('画像が読み込めませんでした'));img.src=uri;
  });
}

async function makeImage(outcome){
  // 結果データからPNGを生成。画面の非表示要素やボタンは含めない。
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1080;
  const ctx=canvas.getContext('2d');
  if(outcome.image && Array.isArray(outcome.fortunes)){
    const [art,logo,sticker]=await Promise.all([
      loadImage(outcome.image),loadImage(config.logoImage).catch(()=>null),loadImage(outcome.labelImage).catch(()=>null),
    ]);
    paintFortuneCard(ctx,config,outcome,shareSettings,{art,logo,sticker});
  }else{
    ctx.fillStyle='#fafafa';ctx.fillRect(0,0,1080,1080);
    ctx.fillStyle='#fff';ctx.fillRect(70,70,940,940);ctx.strokeStyle='#aaa';ctx.lineWidth=3;ctx.strokeRect(70,70,940,940);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#555';ctx.font='36px sans-serif';ctx.fillText(config.title,540,160,820);
    ctx.fillStyle='#202020';ctx.font='bold 155px sans-serif';ctx.fillText(outcome.label,540,370,820);
    ctx.strokeStyle='#d4d4d4';ctx.beginPath();ctx.moveTo(170,510);ctx.lineTo(910,510);ctx.stroke();
    let y=620;ctx.font='bold 44px sans-serif';
    for(const line of wrapCanvas(ctx,outcome.detail||'',810)){ctx.fillText(line,540,y,810);y+=57;}
    y+=35;ctx.font='37px sans-serif';ctx.fillStyle='#555';
    for(const line of wrapCanvas(ctx,outcome.advice||'',810)){ctx.fillText(line,540,y,810);y+=50;}
  }
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(new File([blob],'mikuji-result.png',{type:'image/png'})):reject(Error('画像生成に失敗しました')),'image/png'));
}
function unlock(ctx){
  if(ctx.generation!==generation)return;
  const state=readState(), next=markShared(state,ctx.day,ctx.index);
  writeState(next);
  showResult(next);
}
async function shareResult(state,outcome,shareButton,preparedFile){
  if(shareBusy)return;shareBusy=true;shareButton.disabled=true;
  const context={day:state.day,index:state.history.length,generation};
  const text=formatShareText(shareSettings,config,outcome);
  const url=announcementURL();
  try{
    const file=preparedFile ?? await makeImage(outcome);
    const payload = {files: [file], text: text + '\n' + url};
    if(navigator.share && navigator.canShare?.(payload)){
      try{await navigator.share(payload);unlock(context);return;}
      catch(error){if(error.name==='AbortError')return;/* 対応外の場合は手動シェアへ */}
    }
    if(previewUrl)URL.revokeObjectURL(previewUrl);
    previewUrl=URL.createObjectURL(file);
    shareContext={...context,text,url};
    document.querySelector('#share-preview').src=previewUrl;
    saveImage.href=previewUrl;openX.disabled=true;
    dialog.showModal();
  }catch(error){
    shareButton.textContent='共有画像の生成に失敗しました。再試行';
  }finally{shareBusy=false;shareButton.disabled=false;const active=app.querySelector('#share-button');if(active)active.disabled=false;}
}
saveImage.addEventListener('click',()=>{openX.disabled=false;});
openX.addEventListener('click',()=>{
  if(!shareContext)return;
  // X Web Intent は画像の自動添付をサポートしないため、保存済み画像を手動添付。
  const intent='https://twitter.com/intent/tweet?'+new URLSearchParams({text:shareContext.text,url:shareContext.url});
  const tab=window.open(intent,'_blank');
  if(!tab){openX.textContent='ポップアップを許可して再試行';return;}
  try{tab.opener=null;}catch{}
  const context=shareContext;dialog.close();unlock(context);
});
document.querySelector('#close-share').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=undefined;}shareContext=undefined;openX.disabled=true;openX.textContent='SNS（X）でシェア';});
// シェアダイアログの close イベントは次のタスクで発火するが、念のためctx参照を確保。

const devLaunch=document.querySelector('#dev-launch');
const devDialog=document.querySelector('#dev-dialog');
const devContent=document.querySelector('#dev-content');
const testWeightsKey=config.cookieName+'_test_weights';
let testWeightsMemory=null, devView=0;
function readTestWeights(){
  let raw=testWeightsMemory;
  try{raw=JSON.parse(sessionStorage.getItem(testWeightsKey))??raw;}catch{}
  return validOverrides(config,raw)?raw:null;
}
function saveTestWeights(weights){
  testWeightsMemory=weights;
  try{if(weights)sessionStorage.setItem(testWeightsKey,JSON.stringify(weights));else sessionStorage.removeItem(testWeightsKey);}catch{}
}
function resetDraws(){
  generation++;
  stopDrawPlayback();clearTimeout(revealTimer);busy=false;
  shareBusy=false;shareContext=undefined;
  writeState(emptyDay(today()));
  devDialog.close();title();
  devLaunch.textContent='リセット済';
  setTimeout(()=>{devLaunch.textContent='開発';},1500);
}
function devHeading(text){
  const h=el('h2','',text);h.id='dev-heading';return h;
}
function devMenu(){
  devView++;
  const state=readState();
  const stats=el('div','dev-stats');
  stats.append(el('p','','本日の抽選：'+state.history.length+' / '+(config.maxRetries+1)+'回'),el('p','','シェア：'+(state.sharedToday?'済み':'未実施')));
  devContent.replaceChildren(devHeading('開発者メニュー'),stats,
    button('抽選回数をリセット',resetDraws,'button secondary'),
    button('確率調整（パスコード）',passcodeMenu),
    button('閉じる',()=>devDialog.close(),'text-button'));
}
function passcodeMenu(){
  const view=++devView;
  const form=el('form','dev-form');
  const field=el('input','dev-input');field.type='password';field.name='passcode';field.id='dev-passcode';field.autocomplete='off';field.autocapitalize='off';field.spellcheck=false;field.required=true;field.inputMode='text';field.placeholder='パスコード';
  const label=el('label','sr-only','パスコード');label.htmlFor=field.id;
  const message=el('p','micro dev-error');message.setAttribute('role','status');
  const submit=el('button','button','解除');submit.type='submit';
  form.append(label,field,message,submit);
  form.addEventListener('submit',async e=>{
    e.preventDefault();submit.disabled=true;message.textContent='';
    try{
      const accepted=await verifyPasscode(field.value);
      if(devView!==view || !devDialog.open || !isDevHash(location.hash))return;
      if(accepted){field.value='';adjustmentMenu();return;}
      message.textContent='パスコードが違います。';field.value='';field.focus();
    }catch{message.textContent='確認できませんでした。もう一度お試しください。';}
    finally{submit.disabled=false;}
  });
  devContent.replaceChildren(devHeading('確率調整'),form,button('戻る',devMenu,'text-button'));
  field.focus();
}
function adjustmentMenu(){
  devView++;
  const initial=readTestWeights()??defaultWeights(config);
  const controls={outcomes:[],effects:[]};
  const form=el('form','dev-form');
  function group(name,title){
    const section=el('fieldset','weight-group');
    section.append(el('legend','',title));
    for(const item of config[name]){
      const row=el('label','weight-row');
      const nameText=el('span','',item.label||item.caption||'通常演出');
      const value=el('input','weight-input');value.type='number';value.inputMode='decimal';value.min='0';value.max='1000000';value.step='any';value.required=true;value.value=initial[name][item.id];
      value.setAttribute('aria-label',nameText.textContent+'の重み');
      const probability=el('span','weight-percent','—');
      controls[name].push({id:item.id,value,probability});
      row.append(nameText,value,probability);section.append(row);
    }
    return section;
  }
  function updateProbabilities(){
    for(const group of Object.values(controls)){
      const weights=group.map(x=>x.value.value===''?NaN:Number(x.value.value));
      const total=weights.reduce((sum,n)=>sum+n,0);
      group.forEach((x,i)=>{x.probability.textContent=weights[i]>=0&&total>0&&weights.every(n=>Number.isFinite(n)&&n>=0)?(100*weights[i]/total).toFixed(1)+'%':'—';});
    }
  }
  const note=el('p','micro','重みを変更すると発生率が変わります。0は出現なし。確定演出は大大吉のときだけ抽選し、ほかの結果は通常・レアの重みで抽選します。開発モード中のこのタブだけに適用します。');
  const message=el('p','micro dev-error');message.setAttribute('role','status');
  const submit=el('button','button','テスト設定を適用');submit.type='submit';
  form.append(group('effects','演出の重み（大大吉時の比率）'),group('outcomes','くじ結果の出現頻度'),message,submit);
  form.addEventListener('input',()=>{updateProbabilities();message.textContent='';});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const values=Object.fromEntries(Object.entries(controls).map(([group,rows])=>[group,Object.fromEntries(rows.map(x=>[x.id,x.value.value===''?NaN:Number(x.value.value)]))]));
    if(!validOverrides(config,values)){message.textContent='各結果で再生可能な演出の重みを1つ以上0より大きくしてください。確定演出だけにする場合は大大吉だけを抽選対象にします。';return;}
    saveTestWeights(values);devMenu();
    const success=el('p','micro','テスト設定を適用しました。次の抽選から反映されます。');
    success.setAttribute('role','status');devContent.insertBefore(success,devContent.children[1]);
  });
  devContent.replaceChildren(devHeading('確率調整'),note,form,
    button('標準設定に戻す',()=>{saveTestWeights(null);adjustmentMenu();},'button secondary'),
    button('戻る',devMenu,'text-button'));
  updateProbabilities();
}
function syncDevMode(){
  const enabled=isDevHash(location.hash);
  devLaunch.hidden=!enabled;
  if(!enabled && devDialog.open)devDialog.close();
}
devLaunch.addEventListener('click',()=>{if(!isDevHash(location.hash))return;devMenu();devDialog.showModal();});
devDialog.addEventListener('close',()=>{devView++;devContent.replaceChildren();});
window.addEventListener('hashchange',syncDevMode);
syncDevMode();
title();
