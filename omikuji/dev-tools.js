import {eligibleEffects} from './engine.js';
// 開発用の簡易UIロック。サーバー側認証ではない。
const passcodeHash = '83e19a9ce479dc064bab4bd50134db14918cc967debd3ad223bb8993c523788d';
export const isDevHash = hash => hash === '#dev';
export async function verifyPasscode(input){
  if(typeof input !== 'string' || !/^[a-zA-Z0-9]+$/.test(input))return false;
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
  const hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
  return hex===passcodeHash;
}
function validGroup(items,weights){
  return weights && typeof weights==='object' && items.every(item=>typeof weights[item.id]==='number' && Number.isFinite(weights[item.id]) && weights[item.id]>=0 && weights[item.id]<=1000000) && items.some(item=>weights[item.id]>0);
}
export function validOverrides(base,overrides){
  if(!overrides || !validGroup(base.outcomes,overrides.outcomes) || !validGroup(base.effects,overrides.effects))return false;
  // どの正の重みの結果にも、1つ以上の再生可能な演出が必要。
  return base.outcomes.every(outcome=>overrides.outcomes[outcome.id]===0 ||
    eligibleEffects(base.effects,outcome.id).some(effect=>overrides.effects[effect.id]>0));
}
export function defaultWeights(base){
  return Object.fromEntries(['outcomes','effects'].map(group=>[group,Object.fromEntries(base[group].map(item=>[item.id,item.weight]))]));
}
export function activeConfig(base,devEnabled,overrides){
  if(!devEnabled || !validOverrides(base,overrides))return base;
  return {...base,...Object.fromEntries(['outcomes','effects'].map(group=>[group,base[group].map(item=>({...item,weight:overrides[group][item.id]}))]))};
}
