// 日本語の禁則・語句のまとまりを、画面とPNGで共有する。
const noLineStart=/^[、。，．・：；？！!?…‥）)］\]｝}」』】〉》〕〗〙〛’”ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー〜～]/u;
const noLineEnd=/[（(［\[｛{「『【〈《〔〖〘〚‘“]$/u;
const attached=/^(?:にゃ|ニャ|だにゃ|だニャ|にゃ[〜～ー！!？?]*|[がをはにへでとのもやかねよ])$/u;
let segmenter;
try{segmenter=new Intl.Segmenter('ja',{granularity:'word'});}catch{}
export function phraseParts(text,hints){
  const value=String(text??'');
  if(!value)return [];
  if(Array.isArray(hints)&&hints.every(x=>typeof x==='string'&&x.length)&&hints.join('')===value)return hints.slice();
  const raw=segmenter?Array.from(segmenter.segment(value),x=>x.segment):Array.from(value);
  const parts=[];
  for(const token of raw){
    if(parts.length&&(noLineStart.test(token)||noLineEnd.test(parts.at(-1))||attached.test(token)||/^\s+$/u.test(token)))parts[parts.length-1]+=token;
    else parts.push(token);
  }
  return parts;
}
// 明示した語句が収まらない場合だけ文字単位にフォールバックする。
// ただし小さい仮名・句読点は行頭に来ないようにし、にゃ！も分離させない。
function safeUnits(text){
  const out=[];
  const units=String(text).match(/(?:だ?にゃ|だ?ニャ)[〜～ー]*[！？!?♡。、]*|./gu)??[];
  for(const unit of units){
    if(out.length&&(noLineStart.test(unit)||noLineEnd.test(out.at(-1))||attached.test(unit)))out[out.length-1]+=unit;
    else out.push(unit);
  }
  return out;
}
export function wrapJapanese(text,measure,maxWidth,hints){
  const phrases=phraseParts(text,hints).flatMap(part=>measure(part)>maxWidth?safeUnits(part):[part]);
  if(!phrases.length)return [];
  // 最少行数を優先し、同じ行数なら行の長さを均等に近づける。
  const best=Array(phrases.length+1);best[phrases.length]={count:0,cost:0,lines:[]};
  for(let i=phrases.length-1;i>=0;i--){
    let line='';
    for(let j=i;j<phrases.length;j++){
      line+=phrases[j];
      const width=measure(line);
      if(width>maxWidth&&j>i)break;
      if(!best[j+1])continue;
      const next=best[j+1];
      const candidate={count:next.count+1,cost:next.cost+(maxWidth-Math.min(maxWidth,width))**2,lines:[line,...next.lines]};
      if(!best[i]||candidate.count<best[i].count||(candidate.count===best[i].count&&candidate.cost<best[i].cost))best[i]=candidate;
    }
  }
  return best[0]?.lines??[String(text)];
}
export function appendPhrases(node,text,hints){
  node.classList.add('phrase-text');
  const parts=phraseParts(text,hints);
  parts.forEach((part,index)=>{
    if(index)node.append(document.createElement('wbr'));
    const span=document.createElement('span');
    span.className='text-phrase';
    span.textContent=part;
    node.append(span);
  });
  return node;
}
