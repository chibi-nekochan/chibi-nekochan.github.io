import {wrapJapanese} from './text-layout.js';
import {paintFestiveBackground} from './festive-theme.js';
const fontFamily='system-ui, "Hiragino Sans", "Noto Sans", sans-serif';
function roundPath(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
function panel(ctx,x,y,w,h,r,fill,stroke){
  roundPath(ctx,x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
}
function font(ctx,size,bold=false){ctx.font=(bold?'bold ':'')+size+'px '+fontFamily;}
function contain(ctx,image,x,y,w,h){
  const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const dw=image.naturalWidth*scale,dh=image.naturalHeight*scale;
  ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function fit(ctx,text,{width,size,minSize,maxLines,bold=false,phrases}){
  let lines;
  for(let s=size;s>=minSize;s--){
    font(ctx,s,bold);
    lines=wrapJapanese(text,t=>ctx.measureText(t).width,width,phrases);
    if(lines.length<=maxLines&&lines.every(l=>ctx.measureText(l).width<=width))return {lines,size:s};
  }
  font(ctx,minSize,bold);
  return {lines,size:minSize};
}
function paintText(ctx,text,x,centerY,options){
  const {lines,size}=fit(ctx,text,options);
  font(ctx,size,options.bold);
  const lineHeight=size*1.18;
  lines.forEach((line,i)=>ctx.fillText(line,x,centerY+(i-(lines.length-1)/2)*lineHeight,options.width));
}
// 正方形のSNS向け。実データの文字と画像をそのまま使用し、画面からは切り離す。
export function paintFortuneCard(ctx,config,outcome,shareSettings,{art,logo,sticker}){
  paintFestiveBackground(ctx,1080,1080);
  panel(ctx,19,19,1042,1042,33,'rgba(255,255,255,.13)','#c89953');
  roundPath(ctx,27,27,1026,1026,27);ctx.strokeStyle='#e6c990';ctx.lineWidth=1;ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(logo)contain(ctx,logo,330,38,420,75);
  else{font(ctx,37,true);ctx.fillStyle='#aa2636';ctx.fillText(config.title,540,75,650);}
  if(sticker)contain(ctx,sticker,120,112,840,128);
  else{font(ctx,83,true);ctx.fillStyle='#a11e2e';ctx.fillText(outcome.label,540,176,940);}
  ctx.fillStyle='#67412e';
  paintText(ctx,outcome.detail,540,269,{width:928,size:32,minSize:26,maxLines:2,bold:true,phrases:outcome.detailPhrases});

  // 左：キャラクターを大きく、下にラッキーアイテム。右：全6項目に均一の読み取りスペース。
  const left=43,top=313,artW=445,right=508,panelW=529,bottom=945;
  panel(ctx,left,top,artW,artW,15,'#fffdfa','#cfa05c');
  ctx.save();roundPath(ctx,left+5,top+5,artW-10,artW-10,10);ctx.clip();
  ctx.drawImage(art,left+5,top+5,artW-10,artW-10);ctx.restore();
  panel(ctx,left,top+artW+15,artW,bottom-(top+artW+15),17,'#fff5dc','#dbb77d');
  ctx.fillStyle='#a04440';font(ctx,25,true);ctx.fillText('ラッキーアイテム',left+artW/2,top+artW+51,artW-34);
  ctx.fillStyle='#654022';
  paintText(ctx,outcome.lucky,left+artW/2,top+artW+108,{width:artW-40,size:35,minSize:26,maxLines:2,bold:true});

  panel(ctx,right,top,panelW,bottom-top,16,'rgba(255,253,250,.98)','#d9b77c');
  const rowH=(bottom-top-20)/config.fortuneCategories.length;
  for(const [i,name] of config.fortuneCategories.entries()){
    const y=top+10+i*rowH;
    panel(ctx,right+19,y+7,84,34,10,'#fae5e6');
    ctx.textAlign='center';ctx.fillStyle='#ad2d42';font(ctx,24,true);ctx.fillText(name,right+61,y+25,72);
    ctx.textAlign='left';ctx.fillStyle='#382c2b';
    // 本文はカテゴリの下にフル幅で配置。全行の中心を合わせて余白を一定に保つ。
    paintText(ctx,outcome.fortunes[i],right+20,y+70,{width:panelW-40,size:29,minSize:23,maxLines:2,phrases:outcome.fortunePhrases?.[i]});
    if(i<config.fortuneCategories.length-1){
      ctx.strokeStyle='#ebdaca';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(right+20,y+rowH);ctx.lineTo(right+panelW-20,y+rowH);ctx.stroke();
    }
  }
  ctx.textAlign='center';
  ctx.fillStyle='#a82e3a';font(ctx,26,true);ctx.fillText(config.credit,540,985,920);
  ctx.fillStyle='#8a7567';font(ctx,20);ctx.fillText(shareSettings.imagePermission,540,1021,920);
}
