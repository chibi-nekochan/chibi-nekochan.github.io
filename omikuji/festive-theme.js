// ちび猫ちゃんのお正月配色。正月の和柄は背景専用で、中央の読み取り領域を空ける。
function blossom(ctx,x,y,r,color,opacity=.8){
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=opacity;
  ctx.fillStyle=color;
  for(let i=0;i<5;i++){
    const a=-Math.PI/2+i*Math.PI*2/5;
    ctx.beginPath();ctx.arc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.52,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#ffdc87';ctx.beginPath();ctx.arc(0,0,r*.23,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function paw(ctx,x,y,r,color,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=color;
  ctx.beginPath();ctx.ellipse(0,r*.28,r*.58,r*.43,0,0,Math.PI*2);ctx.fill();
  [[-.65,-.24,-.36],[-.23,-.62,-.13],[.23,-.62,.13],[.65,-.24,.36]].forEach(([dx,dy,a])=>{
    ctx.beginPath();ctx.ellipse(dx*r,dy*r,r*.23,r*.32,a,0,Math.PI*2);ctx.fill();
  });
  ctx.restore();
}
function sparkle(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);
  ctx.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);
  ctx.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);
  ctx.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);ctx.fill();
}
export function paintFestiveBackground(ctx,width,height){
  const scale=Math.min(width,height)/1080;
  const bg=ctx.createLinearGradient(0,0,width,height);
  bg.addColorStop(0,'#ffe8e9');bg.addColorStop(.44,'#fff8ed');bg.addColorStop(.76,'#fff9ef');bg.addColorStop(1,'#f8e2bf');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
  // 青海波を上下の端に。淡い金色で文字には重ねない。
  const u=55*scale;
  ctx.save();
  ctx.strokeStyle='rgba(189,136,62,.17)';ctx.lineWidth=Math.max(1,2*scale);
  for(const edge of [0,1]){
    const top=edge?height-145*scale:0;
    for(let row=0;row<3;row++){
      const y=top+row*u*.77;
      for(let x=-(row%2)*u-u; x<width+u; x+=u*2){
        if(!edge&&x>width*.24&&x<width*.76)continue;
        for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x,y+u,u*(1-i*.22),Math.PI,2*Math.PI);ctx.stroke();}
      }
    }
  }
  ctx.restore();
  const points=[
    [.075,.085,24,'#ee9ba6'],[.116,.045,15,'#d95670'],[.035,.155,14,'#f5b8bf'],
    [.93,.07,25,'#e995a6'],[.88,.035,14,'#f3b3ba'],[.97,.145,15,'#db6479'],
    [.045,.91,23,'#ee9ba6'],[.096,.955,14,'#d95670'],[.95,.92,20,'#f0a5b0'],
  ];
  for(const [x,y,r,c] of points)blossom(ctx,width*x,height*y,r*scale,c);
  for(const [x,y,r,c,a] of [[.16,.105,24,'#83b4d130',-.4],[.845,.118,21,'#dfa3b25a',.4],[.145,.88,19,'#dba8ab50',-.4],[.87,.88,24,'#91b6d047',.3]])paw(ctx,width*x,height*y,r*scale,c,a);
  for(const [x,y,r] of [[.19,.043,7],[.025,.24,6],[.805,.05,8],[.96,.22,8],[.12,.84,7],[.92,.82,8],[.78,.96,5]])sparkle(ctx,width*x,height*y,r*scale,'#c9964677');
}
export function installFestiveBackground(){
  // 同じ装飾をスマホ・デスクトップの縦横比に合わせて描画。CSSに画像として渡す。
  const render=(w,h)=>{const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paintFestiveBackground(canvas.getContext('2d'),w,h);return 'url("'+canvas.toDataURL('image/png')+'")';};
  document.documentElement.style.setProperty('--festive-tall',render(650,1080));
  document.documentElement.style.setProperty('--festive-wide',render(1440,900));
}
