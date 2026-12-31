export function dayKey(now = new Date(), timeZone = 'Asia/Tokyo') {
  const p = new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const values = Object.fromEntries(p.map(({type,value})=>[type,value]));
  return [values.year,values.month,values.day].join('-');
}
export function weightedPick(items, rng = Math.random) {
  const candidates = items.filter(x=>Number.isFinite(x.weight)&&x.weight>0);
  if (!candidates.length) throw Error('正の抽選重みが必要です');
  let n = rng()*candidates.reduce((sum,x)=>sum+x.weight,0);
  for(const x of candidates){ n-=x.weight; if(n<0)return x; }
  return candidates.at(-1);
}
export function emptyDay(day) { return { day, history: [], sharedToday: false }; }
export function normalize(raw,day,maxRetries){
  if(!raw || raw.day!==day || !Array.isArray(raw.history))return emptyDay(day);
  const history = raw.history.filter(x=>x && typeof x.outcomeId==='string' && typeof x.effectId==='string').slice(0,maxRetries+1);
  // 旧版で既に再抽選済みなら、初回共有済みとして引き継ぐ。
  const legacyShared = history.length > 1 || (Number.isInteger(raw.sharedDraw) && raw.sharedDraw > 0 && raw.sharedDraw <= history.length);
  const sharedToday = history.length > 0 && (raw.sharedToday === true || legacyShared);
  return {day,history,sharedToday};
}
export function canDraw(state,maxRetries){
  return !state.history.length || (state.history.length<maxRetries+1 && state.sharedToday===true);
}
// 制約のない演出はどの結果にも対応。制約付き演出だけ適格な結果に限定。
export function eligibleEffects(effects,outcomeId){
  return effects.filter(effect=>!Array.isArray(effect.eligibleOutcomeIds)||effect.eligibleOutcomeIds.includes(outcomeId));
}
export function draw(state,config,rng=Math.random){
  if(!canDraw(state,config.maxRetries))return null;
  const outcome = weightedPick(config.outcomes,rng);
  const effect = weightedPick(eligibleEffects(config.effects,outcome.id),rng);
  return {...state,history:[...state.history,{outcomeId:outcome.id,effectId:effect.id}]};
}
export function markShared(state, expectedDay, expectedDraw){
  if(state.day!==expectedDay || state.history.length!==expectedDraw || expectedDraw<1) return state;
  return {...state, sharedToday:true};
}
export function retriesLeft(state,maxRetries){
  return Math.max(0,maxRetries+1-Math.max(1,state.history.length));
}
