/* 服务端 OCR 识别引擎：移植自网站 earth/index.html 的 BattleOCR，网站端不改。
   浏览器 API -> Node 等价：canvas=@napi-rs/canvas，createImageBitmap=loadImage，tesseract=npm 包。
   依赖 tesseract.js@7 + @napi-rs/canvas，字库与模板路径由 init 注入。 */
'use strict';
const { createCanvas, loadImage } = require('@napi-rs/canvas');
let LANG_PATH = '';
let TEMPLATES_RAW = [];

const BattleOCR=(()=>{
  let worker=null,loading=null,templates=null,generation=0,pendingController=null;
  const bytes=s=>new Uint8Array(Buffer.from(s,'base64'));
  const canvas=(w,h)=>createCanvas(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  const __enc=async c=>Buffer.from(await c.encode('png'));
  const lines=data=>(data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]);
  const Tesseract = require('tesseract.js');
  async function engine(onProgress=()=>{}){
    if(worker)return worker;
    if(loading)return loading;
    const epoch=generation,controller=new AbortController();pendingController=controller;
    loading=(async()=>{
      onProgress('正在加载识别引擎…');
      let settled=false;
      const creation=Tesseract.createWorker(['chi_sim','eng'],1,{
        langPath:LANG_PATH,cacheMethod:'none',gzip:true,
        logger:message=>{
          if(epoch!==generation)return;
          const status={'loading tesseract core':'正在加载识别引擎','initializing tesseract':'正在初始化识别引擎','loading language traineddata':'正在加载识别字库','initializing api':'正在准备识别字库'}[message.status];
          if(status)onProgress(status+' '+Math.round((message.progress||0)*100)+'%');
        }
      });
      creation.then(result=>{if(!settled&&controller.signal.aborted)result.terminate();},()=>{});
      try{
        const result=await bounded(creation,controller.signal,120000,'识别引擎准备超时，请重试');
        if(epoch!==generation){await result.terminate();throw Error('识别已取消')}
        worker=result;settled=true;
        return new Proxy(result,{get(target,key){const value=target[key];return ['recognize','reinitialize','setParameters'].includes(key)
          ?(...args)=>bounded(value.apply(target,args),controller.signal,90000,'图片识别超时，请换一张清晰截图重试'):value;}});
      }catch(error){controller.abort();throw error;}
    })().finally(()=>{if(epoch===generation)loading=null});
    return loading;
  }
  function bounded(task,signal,ms,message){
    return new Promise((resolve,reject)=>{
      const abort=()=>finish(reject,Error('识别已取消'));
      const timer=setTimeout(()=>finish(reject,Error(message)),ms);
      function finish(callback,value){clearTimeout(timer);signal.removeEventListener('abort',abort);callback(value)}
      signal.addEventListener('abort',abort,{once:true});
      if(signal.aborted){abort();return;}
      Promise.resolve(task).then(value=>finish(resolve,value),error=>finish(reject,error));
    });
  }
  async function terminate(){generation++;pendingController?.abort();pendingController=null;const old=worker;worker=null;loading=null;if(old)await old.terminate()}
  function colored(r,g,b){return (r>150&&r-g>45&&r-b>40)||(g>85&&g-r>18&&g-b>25)}
  function pixelData(c){return c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data}
  function labelKey(text){
    const t=text.replace(/\s/g,'');let kind=t.includes('盾')?0:/[矛予]兵/.test(t)?1:/射[手于]/.test(t)?2:null;
    const metric=t.includes('攻击')?0:t.includes('防御')?1:t.includes('穿透')?2:t.includes('生命')?3:null;
    return kind!==null&&metric!==null?{kind,metric}:null;
  }
  function colorGroups(c,pixels){
    const rows=[];for(let y=0;y<c.height;y++){let n=0;for(let x=Math.floor(c.width*.025);x<c.width*.975;x++){if(x>c.width*.36&&x<c.width*.64)continue;const i=(y*c.width+x)*4;if(colored(pixels[i],pixels[i+1],pixels[i+2]))n++}if(n>Math.max(5,c.width*.012))rows.push(y)}
    const groups=[];for(const y of rows){let g=groups.at(-1);if(!g||y-g.bottom>3){g={top:y,bottom:y};groups.push(g)}else g.bottom=y}return groups.filter(g=>g.bottom-g.top>c.width*.009&&g.bottom-g.top<c.width*.055).map(g=>({...g,y:(g.top+g.bottom)/2}));
  }
  function numberCrop(c,pixels,box,mode){
    const left=Math.max(0,Math.floor(box.left)),top=Math.max(0,Math.floor(box.top)),right=Math.min(c.width,Math.ceil(box.right)),bottom=Math.min(c.height,Math.ceil(box.bottom));
    if(right<=left||bottom<=top)return null;
    if(mode==='original'){const out=canvas((right-left)*3+30,(bottom-top)*3+24),ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height);ctx.filter='grayscale(1) contrast(1.6)';ctx.drawImage(c,left,top,right-left,bottom-top,15,12,(right-left)*3,(bottom-top)*3);return out}
    const temp=canvas(right-left,bottom-top),ctx=temp.getContext('2d'),im=ctx.createImageData(temp.width,temp.height);let foreground=0;
    for(let y=0;y<temp.height;y++)for(let x=0;x<temp.width;x++){
      const src=((top+y)*c.width+left+x)*4,dst=(y*temp.width+x)*4,r=pixels[src],g=pixels[src+1],b=pixels[src+2];
      const ink=mode==='color'?colored(r,g,b):mode==='white'?r>180&&g>180&&b>180:Math.max(r,g,b)<180;
      const v=ink?0:255;foreground+=ink;im.data[dst]=im.data[dst+1]=im.data[dst+2]=v;im.data[dst+3]=255;
    }
    if(foreground<8)return null;ctx.putImageData(im,0,0);
    const scale=Math.min(4,Math.max(2,55/temp.height)),out=canvas(temp.width*scale+30,temp.height*scale+24),o=out.getContext('2d');o.fillStyle='white';o.fillRect(0,0,out.width,out.height);o.drawImage(temp,15,12,temp.width*scale,temp.height*scale);return out;
  }
  async function readNumber(w,c,kind){
    if(!c)return {value:null,confidence:0,raw:'',state:'review'};
    const {data}=await w.recognize(await __enc(c),{}, {text:true,blocks:true});const raw=data.text.trim(),s=raw.replace(/\s/g,'');let value=null,valid=false;
    if(kind==='tier'){
      const m=s.match(/^([1-9]\d?)(?:[.,](\d)[.,]?)?(?:%|级)?$/);
      if(m?.[2]&&m[2]!=='0')return {value:null,confidence:data.confidence,raw,state:'review',fractional:m[1]+'.'+m[2]};
      if(m)value=Number(m[1]);valid=[10,11].includes(value);
      if(!valid)value=null;
    }else if(kind==='count'){
      if(/^[+]?\d+$/.test(s)||/^[+]?\d{1,3}(?:[,.]\d{3})+$/.test(s)){value=Number(s.replace(/[+,.]/g,''));valid=Number.isSafeInteger(value)&&value>=0}
    }else{
      const matches=[...s.matchAll(/[+-]?\d+(?:[.,]\d+)?(?=%)/g)];
      if(matches.length===1){value=Number(matches[0][0].replace(',','.'));valid=Number.isFinite(value)}
      else if(/^[+-]?\d+(?:[.,]\d+)?$/.test(s)){value=Number(s.replace(',','.'))}
      if(kind==='ratio'&&value!==null&&(value<0||value>100)){value=null;valid=false}
    }
    const reliable=valid&&data.confidence>=78&&(kind==='count'||kind==='tier'||/[.,]/.test(s));
    return {value,confidence:data.confidence,raw,state:reliable?'high':'review'};
  }
  function findCards(c,pixels,bottom){
    const w=c.width,h=Math.min(c.height,Math.floor(bottom)),mask=new Uint8Array(w*h),out=[],queue=new Int32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];if(r>165&&r>g*1.2&&g>55&&r>b*1.2&&b<180)mask[y*w+x]=1}
    for(let idx=0;idx<mask.length;idx++){
      if(!mask[idx])continue;let head=0,tail=1;queue[0]=idx;mask[idx]=0;let x0=w,y0=h,x1=0,y1=0;
      while(head<tail){const at=queue[head++],x=at%w,y=Math.floor(at/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(const next of [x>0?at-1:-1,x+1<w?at+1:-1,y>0?at-w:-1,y+1<h?at+w:-1])if(next>=0&&mask[next]){mask[next]=0;queue[tail++]=next}}
      const cw=x1-x0+1,ch=y1-y0+1;if(cw>w*.07&&cw<w*.23&&ch/cw>.55&&ch/cw<1.8&&tail>cw*2){const height=ch<cw*.85?cw:ch;out.push({left:x0,top:y0,right:x1+1,bottom:y0+height,width:cw,height})}
    }
    if(!out.length)return [];
    const groups=[];for(const b of out){let g=groups.find(g=>Math.abs(g[0].top-b.top)<b.height*.25);if(!g){g=[];groups.push(g)}g.push(b)}
    return groups.sort((a,b)=>b.length-a.length||b[0].top-a[0].top)[0].sort((a,b)=>a.left-b.left);
  }
  function vector(c,box){const out=canvas(24,24);out.getContext('2d').drawImage(c,box.left+box.width*.08,box.top+box.height*.08,box.width*.84,box.height*.64,0,0,24,24);return pixelData(out)}
  async function classify(c,card){
    if(!templates)templates=await Promise.all(TEMPLATES_RAW.map(async t=>{const img=await loadImage(Buffer.from(t.image,'base64'));const p=canvas(img.width,img.height);p.getContext('2d').drawImage(img,0,0);return {...t,vector:vector(p,{left:0,top:0,width:p.width,height:p.height})}}));
    const v=vector(c,card),rank=templates.map(t=>{let sum=0;for(let i=0;i<v.length;i++)if(i%4!==3)sum+=(v[i]-t.vector[i])**2;return {...t,distance:Math.sqrt(sum/(24*24*3))/255}}).sort((a,b)=>a.distance-b.distance),best=rank[0],other=rank.find(t=>t.kind!==best.kind);
    const accepted=best.distance<.18&&other.distance-best.distance>.018;
    return {kind:accepted?best.kind:null,tier:accepted?best.tier:null,distance:best.distance,margin:other.distance-best.distance};
  }
  function tierCrop(c,pixels,card,end){
    return numberCrop(c,pixels,{left:card.left+card.width*.17,right:card.left+card.width*end,
      top:card.top+card.height*.76,bottom:card.bottom-card.height*.03},'white');
  }
  function bluePage(c,pixels){let blue=0,n=0;for(let y=Math.floor(c.height*.2);y<c.height*.85;y+=7){const i=(y*c.width+Math.floor(c.width*.01))*4;n++;if(pixels[i+2]>pixels[i]*1.5&&pixels[i]<80)blue++}return blue/n>.7}
  // 同列同 metric 的三兵种加成通常一致；某值恰为众数漏掉一位数字时按众数修正（如 41→411、13→113）。
  function missingDigit(short,long){
    const a=String(short).replace(/[^\d]/g,''),b=String(long).replace(/[^\d]/g,'');
    if(b.length!==a.length+1)return false;
    let i=0;for(let j=0;j<b.length&&i<a.length;j++)if(b[j]===a[i])i++;
    return i===a.length;
  }
  function crossCorrect(fields){
    // 加成：按 side 全局统计。两位整数且恰为某高频三位数漏一位时修正（41→411、13→113）。
    const grid=[[],[]];for(const f of fields)if(f.type==='bonus'&&f.value!==null&&f.value!==undefined)grid[f.side].push(f);
    for(let side=0;side<2;side++){
      const arr=grid[side];if(arr.length<2)continue;
      const freq={};for(const f of arr){const k=String(f.value);freq[k]=(freq[k]||0)+1}
      for(const f of arr){
        const cur=String(f.value);if(String(cur).replace(/[^\d]/g,'').length!==2)continue;
        for(const [cand,count] of Object.entries(freq)){
          if(count<2||cand===cur||!missingDigit(cur,cand))continue;
          f.value=Number(cand);f.raw=(f.raw||'')+'（按同侧'+cand+'修正）';f.state='review';break;
        }
      }
    }
    // 等级：同侧多数兵种一致时，缺失的那格按众数补全
    const tiers=[[],[]];for(const f of fields)if(f.type==='tier'&&f.value!==null&&f.value!==undefined)tiers[f.side].push(f);
    for(let side=0;side<2;side++){
      const arr=tiers[side];if(arr.length<2)continue;
      const freq={};for(const f of arr){const k=String(f.value);freq[k]=(freq[k]||0)+1}
      const best=Object.entries(freq).sort((a,b)=>b[1]-a[1])[0];if(!best||best[1]<2)continue;
      for(const f of fields)if(f.type==='tier'&&f.side===side&&(f.value===null||f.value===undefined)){
        f.value=Number(best[0]);f.raw=(f.raw||'')+'（按同侧'+best[0]+'级补全）';f.state='review';
      }
    }
  }
  async function recognize(bitmap,onField,onProgress=()=>{},onDebug=()=>{}){
    const collected=[];const origEmit=onField;onField=f=>{collected.push(f);origEmit(f)};
    const epoch=generation,check=()=>{if(epoch!==generation)throw Error('识别已取消')};onProgress('正在准备内置离线识别引擎…');const w=await engine(onProgress);check();
    const c=canvas(1000,bitmap.height*1000/bitmap.width);c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);const pixels=pixelData(c);
    onProgress('正在定位属性名称和兵种头像…');await w.reinitialize(['chi_sim','eng']);await w.setParameters({tessedit_pageseg_mode:'11',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    const labelCanvas=canvas(c.width*.4,c.height);labelCanvas.getContext('2d').drawImage(c,c.width*.3,0,c.width*.4,c.height,0,0,labelCanvas.width,labelCanvas.height);
    const labelsRead=await w.recognize(await __enc(labelCanvas),{}, {text:true,blocks:true});check();onDebug('属性名称\n'+labelsRead.data.text);
    const anchors=[];for(const l of lines(labelsRead.data)){const key=labelKey(l.text);if(key&&!anchors.some(a=>a.kind===key.kind&&a.metric===key.metric))anchors.push({...key,y:(l.bbox.y0+l.bbox.y1)/2,height:l.bbox.y1-l.bbox.y0,confidence:l.confidence})}
    const groups=colorGroups(c,pixels);
    if(anchors.length>=4&&anchors.length<12){
      const n=anchors.length,xbar=anchors.reduce((s,a)=>s+a.kind*4+a.metric,0)/n,ybar=anchors.reduce((s,a)=>s+a.y,0)/n;
      const slope=anchors.reduce((s,a)=>s+(a.kind*4+a.metric-xbar)*(a.y-ybar),0)/anchors.reduce((s,a)=>s+(a.kind*4+a.metric-xbar)**2,0),intercept=ybar-slope*xbar;
      if(slope>c.width*.04&&anchors.every(a=>Math.abs(a.y-intercept-slope*(a.kind*4+a.metric))<slope*.12))for(let i=0;i<12;i++){
        if(anchors.some(a=>a.kind===Math.floor(i/4)&&a.metric===i%4))continue;
        const g=groups.find(g=>Math.abs(g.y-intercept-slope*i)<slope*.15);
        if(g)anchors.push({kind:Math.floor(i/4),metric:i%4,y:g.y,height:g.bottom-g.top,confidence:n>=8?85:50});
      }
    }
    if(anchors.length<8&&groups.length>=12){const gs=groups.slice(-12),gaps=gs.slice(1).map((g,i)=>g.y-gs[i].y),avg=gaps.reduce((a,b)=>a+b,0)/gaps.length;if(gaps.every(g=>Math.abs(g-avg)<avg*.22))for(let i=0;i<12;i++)if(!anchors.some(a=>a.kind===Math.floor(i/4)&&a.metric===i%4))anchors.push({kind:Math.floor(i/4),metric:i%4,y:gs[i].y,height:gs[i].bottom-gs[i].top,confidence:50})}
    anchors.sort((a,b)=>a.y-b.y);const firstY=anchors[0]?.y??c.height*.55;
    const blue=bluePage(c,pixels),cards=findCards(c,pixels,firstY-c.width*.045);onDebug(JSON.stringify({size:[c.width,c.height],anchors,cards,blue}));
    await w.reinitialize('eng');await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789.,+-%',preserve_interword_spaces:'0'});
    let completed=0;
    for(const a of anchors){
      const nearest=groups.reduce((best,g)=>Math.abs(g.y-a.y)<Math.abs((best?.y??Infinity)-a.y)?g:best,null),y=nearest&&Math.abs(nearest.y-a.y)<c.width*.03?nearest.y:a.y,h=Math.max(a.height,c.width*.027);
      for(let side=0;side<2;side++){
        check();onProgress('正在读取属性 '+(++completed)+' / '+anchors.length*2+'…');const box={left:c.width*(side?.65:.025),right:c.width*(side?.975:.35),top:y-h*.8,bottom:y+h*.8};let field=await readNumber(w,numberCrop(c,pixels,box,'color'),'bonus');
        if(field.state==='review'){const alt=await readNumber(w,numberCrop(c,pixels,box,'original'),'bonus');if(alt.value!==null&&(field.value===null||alt.confidence>field.confidence)){if(field.value!==null&&alt.value!==field.value)alt.state='review';alt.raw+=' / 初读：'+field.raw;field=alt}}
        check();if(a.confidence<65||a.height*bitmap.width/c.width<16)field.state='review';onField({type:'bonus',side,kind:a.kind,metric:a.metric,...field});
      }
    }
    const found=[[],[]],uncertain=[false,false];
    if(blue)onField({type:'mode',side:0,value:'total'});
    for(const card of cards){
      check();const side=blue?1:(card.left+card.right)/2<c.width/2?0:1,match=await classify(c,card);onDebug(JSON.stringify({side,card,match}));
      if(match.kind===null){uncertain[side]=true;continue}if(found[side].some(f=>f.kind===match.kind)){uncertain[side]=true;continue}
      const kind=match.kind;onProgress('正在读取'+(side?'对方':'我方')+['盾兵','矛兵','射手'][kind]+'…');
      const amountBox={left:card.left-card.width*.12,right:card.right+card.width*.15,top:card.bottom+card.height*.015,bottom:card.bottom+card.height*.35};
      const amountCanvas=numberCrop(c,pixels,amountBox,'dark');let amount=await readNumber(w,amountCanvas,'ratio');if(!amount.raw.includes('%'))amount=await readNumber(w,amountCanvas,'count');const mode=amount.raw.includes('%')?'ratio':'counts';
      const tier=await readNumber(w,tierCrop(c,pixels,card,.69),'tier');
      check();found[side].push({kind,mode,amount,tier,card,match});
    }
    const unreadTiers=found.flat().filter(f=>f.tier.value===null);
    if(unreadTiers.length){
      await w.reinitialize('chi_sim');check();
      await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789.,级',preserve_interword_spaces:'0'});
      for(const f of unreadTiers){
        check();const reading=await readNumber(w,tierCrop(c,pixels,f.card,.78),'tier');check();
        if(reading.fractional||(!f.tier.fractional&&reading.value!==null))f.tier=reading;
        const ambiguous=/\d\s*[.,]\s*(?:[1-9]|\d\s*\d)/.test(f.tier.raw);
        if(f.tier.value===null&&!f.tier.fractional&&!ambiguous&&f.match.tier!==null&&f.match.distance<.12){
          f.tier={...f.tier,value:f.match.tier,state:'review',raw:f.tier.raw+'（头像辅助）'};
        }
      }
    }
    for(let side=0;side<2;side++){
      const list=found[side];if(!list.length)continue;const modes=new Set(list.map(f=>f.mode));const mode=modes.size===1?list[0].mode:'counts';onField({type:'mode',side,value:mode});
      for(const f of list){
        const small=f.card.height*bitmap.width/c.width*.22<16;
        onField({type:'count',side,kind:f.kind,...f.amount,state:small||modes.size!==1?'review':f.amount.state});
        onField({type:'tier',side,kind:f.kind,...f.tier,state:small?'review':f.tier.state});
      }
      // Missing slots are zero only when all visible cards on that side have an unambiguous identity.
      if(!uncertain[side])for(let kind=0;kind<3;kind++)if(!list.some(f=>f.kind===kind))onField({type:'count',side,kind,value:0,state:'high',confidence:95,raw:'该侧未出征此兵种'});
    }
    crossCorrect(collected);
    return {anchors:anchors.length,cards:cards.length,blue};
  }
  return {recognize,terminate};
})();
module.exports = { create: (opts) => {
  LANG_PATH = opts.langPath;
  TEMPLATES_RAW = opts.templates;
  return BattleOCR;
}};
