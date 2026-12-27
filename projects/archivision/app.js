(()=>{"use strict";
const $=id=>document.getElementById(id),canvas=$("canvas"),ctx=canvas.getContext("2d");
const UNIT=58,ORIGIN=92,colors={bed:"#c9b9a4",sofa:"#b99a78",table:"#9b7654",chair:"#a98766",kitchen:"#b7b8b2",plant:"#6f9875",door:"#9c7654",window:"#6eb5c8",wall:"#34465a"};
let items=[],tool="select",selected=null,zoom=1,history=[],future=[],view="2d",recognition=null,drag=null,wallPreview=null,threeCleanup=null,roomState={w:10,d:12,h:3};
const readRoomInputs=()=>({w:Math.min(40,Math.max(2,Number($("roomWidth").value)||10)),d:Math.min(40,Math.max(2,Number($("roomDepth").value)||12)),h:Math.min(8,Math.max(2,Number($("height").value)||3))});const room=()=>({...roomState});
const clone=()=>JSON.parse(JSON.stringify(items));
function snapshot(){history.push({items:clone(),room:room()});if(history.length>80)history.shift();future=[]}
function setState(s){$("state").textContent=s}
function worldPoint(e){const r=canvas.getBoundingClientRect();return{x:((e.clientX-r.left)*canvas.width/r.width/zoom-ORIGIN)/UNIT,y:((e.clientY-r.top)*canvas.height/r.height/zoom-ORIGIN)/UNIT}}
function inRoom(p){const a=room();return p.x>=0&&p.y>=0&&p.x<=a.w&&p.y<=a.d}
function snap(v){return Math.round(v*4)/4}
function draw(){
 const a=room(),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.save();ctx.scale(zoom,zoom);
 ctx.fillStyle="#e9edf1";ctx.fillRect(0,0,w/zoom,h/zoom);
 ctx.strokeStyle="#d5dce3";ctx.lineWidth=1;for(let gx=0;gx<w/zoom;gx+=UNIT/4){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,h/zoom);ctx.stroke()}for(let gy=0;gy<h/zoom;gy+=UNIT/4){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(w/zoom,gy);ctx.stroke()}
 const rw=a.w*UNIT,rd=a.d*UNIT;ctx.fillStyle="#f7f4ee";ctx.fillRect(ORIGIN,ORIGIN,rw,rd);
 ctx.strokeStyle="#26394e";ctx.lineWidth=9;ctx.strokeRect(ORIGIN,ORIGIN,rw,rd);
 ctx.fillStyle="#40536a";ctx.font="bold 14px Arial";ctx.textAlign="center";ctx.fillText(a.w.toFixed(2)+" m",ORIGIN+rw/2,ORIGIN-23);ctx.save();ctx.translate(ORIGIN-26,ORIGIN+rd/2);ctx.rotate(-Math.PI/2);ctx.fillText(a.d.toFixed(2)+" m",0,0);ctx.restore();
 items.forEach(i=>{const px=ORIGIN+i.x*UNIT,py=ORIGIN+i.y*UNIT,iw=i.w*UNIT,ih=i.h*UNIT;
 ctx.save();ctx.fillStyle=i.type==="wall"?colors.wall:(colors[i.type]||"#aaa");ctx.strokeStyle=i.id===selected?"#d19d46":"#34465a";ctx.lineWidth=i.id===selected?3:1.5;
 if(i.type==="wall"){ctx.lineWidth=Math.max(5,(i.thickness||.14)*UNIT);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+iw,py+ih);ctx.stroke()}
 else if(i.type==="door"){ctx.fillStyle="#f7f4ee";ctx.fillRect(px,py,iw,ih);ctx.strokeStyle="#9c7654";ctx.lineWidth=2;ctx.beginPath();ctx.arc(px,py,Math.max(iw,ih),0,Math.PI/2);ctx.stroke();ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+iw,py);ctx.stroke()}
 else if(i.type==="window"){ctx.fillStyle="#b7e0e8";ctx.fillRect(px,py,iw,ih);ctx.strokeRect(px,py,iw,ih);ctx.beginPath();ctx.moveTo(px,py+ih/2);ctx.lineTo(px+iw,py+ih/2);ctx.stroke()}
 else {ctx.fillRect(px,py,iw,ih);ctx.strokeRect(px,py,iw,ih);ctx.fillStyle="#27384a";ctx.font="11px Arial";ctx.textAlign="center";ctx.fillText(i.label||i.type,px+iw/2,py+ih/2+4)}
 if(i.id===selected){ctx.setLineDash([5,3]);ctx.strokeStyle="#c58b2b";ctx.strokeRect(px-4,py-4,iw+8,ih+8)}
 ctx.restore()});
 if(wallPreview){const p=wallPreview;ctx.strokeStyle="#d19d46";ctx.lineWidth=5;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(ORIGIN+p.x*UNIT,ORIGIN+p.y*UNIT);ctx.lineTo(ORIGIN+p.endX*UNIT,ORIGIN+p.endY*UNIT);ctx.stroke();ctx.setLineDash([])}
 ctx.restore();
}
function updateProps(){const i=items.find(v=>v.id===selected);$("props").textContent=i?((i.label||i.type)+" · "+i.w.toFixed(2)+" × "+i.h.toFixed(2)+" م"):"حدد عنصراً لعرض خصائصه";["X","Y","W","H"].forEach(k=>{$("prop"+k).value=i?i[k.toLowerCase()].toFixed(2):"";$("prop"+k).disabled=!i});$("material").disabled=!i;if(i)$("material").value=i.material||"oak"}
function hit(p){return [...items].reverse().find(i=>p.x>=Math.min(i.x,i.x+i.w)-.16&&p.x<=Math.max(i.x,i.x+i.w)+.16&&p.y>=Math.min(i.y,i.y+i.h)-.16&&p.y<=Math.max(i.y,i.y+i.h)+.16)}
function add(type,p){snapshot();const sizes={bed:[2,1.8],sofa:[2.3,.9],table:[1.2,.8],chair:[.65,.65],kitchen:[2.4,.65],plant:[.55,.55],door:[.9,.12],window:[1.5,.12],wall:[2,.14]};const [w,h]=sizes[type]||[1,1];const it={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),type,x:snap(Math.max(0,Math.min(p.x,room().w-w))),y:snap(Math.max(0,Math.min(p.y,room().d-h))),w,h,material:"oak",label:({bed:"سرير",sofa:"أريكة",table:"طاولة",chair:"كرسي",kitchen:"مطبخ",plant:"نبات",door:"باب",window:"نافذة",wall:"جدار"})[type]||type};items.push(it);selected=it.id;draw();updateProps();setState("تمت إضافة "+it.label)}
canvas.addEventListener("pointerdown",e=>{const p=worldPoint(e);if(!inRoom(p)){selected=null;updateProps();draw();return}
 if(tool==="wall"){const sx=snap(p.x),sy=snap(p.y);wallPreview={x:sx,y:sy,endX:sx,endY:sy};drag={drawingWall:true,startX:sx,startY:sy};canvas.setPointerCapture(e.pointerId);draw()}
 else if(tool==="select"){const i=hit(p);selected=i?.id||null;if(i){drag={id:i.id,dx:p.x-i.x,dy:p.y-i.y,moved:false};canvas.setPointerCapture(e.pointerId)}updateProps();draw()}
 else if(tool==="delete"){const i=hit(p);if(i){snapshot();items=items.filter(v=>v.id!==i.id);selected=null;updateProps();draw();setState("تم حذف العنصر")}}
 else add(tool,p)});
canvas.addEventListener("pointermove",e=>{if(!drag)return;const p=worldPoint(e);if(drag.drawingWall){const ex=snap(Math.max(0,Math.min(room().w,p.x))),ey=snap(Math.max(0,Math.min(room().d,p.y)));if(Math.abs(ex-drag.startX)>=Math.abs(ey-drag.startY)){wallPreview={x:Math.min(ex,drag.startX),y:drag.startY,endX:Math.max(ex,drag.startX),endY:drag.startY}}else{wallPreview={x:drag.startX,y:Math.min(ey,drag.startY),endX:drag.startX,endY:Math.max(ey,drag.startY)}}draw();return}const i=items.find(v=>v.id===drag.id);if(!i)return;const nx=snap(Math.max(0,Math.min(room().w-i.w,p.x-drag.dx))),ny=snap(Math.max(0,Math.min(room().d-i.h,p.y-drag.dy)));if(nx!==i.x||ny!==i.y){if(!drag.moved){snapshot();drag.moved=true}i.x=nx;i.y=ny;draw();updateProps()}});
canvas.addEventListener("pointerup",()=>{if(drag){const drewWall=drag.drawingWall;if(drewWall&&wallPreview){const p=wallPreview,length=Math.hypot(p.endX-p.x,p.endY-p.y);if(length>=.5){snapshot();const it={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),type:"wall",x:p.x,y:p.y,w:p.endX-p.x,h:p.endY-p.y,thickness:.14,material:"white",label:"جدار"};items.push(it);selected=it.id;updateProps();setState("تم رسم جدار بطول "+length.toFixed(2)+" م")}else setState("الجدار قصير جداً، اسحب لمسافة نصف متر على الأقل");wallPreview=null;draw()}drag=null;if(view==="3d")render3d();if(!drewWall)setState("تم تحديث المخطط")}});canvas.addEventListener("pointercancel",()=>{drag=null;wallPreview=null;draw()});
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{tool=b.dataset.tool;document.querySelectorAll("[data-tool]").forEach(v=>v.classList.toggle("active",v===b));setState("الأداة: "+b.textContent)}));
["propX","propY","propW","propH"].forEach(id=>$(id).addEventListener("change",()=>{const i=items.find(v=>v.id===selected);if(!i)return;const k=id.slice(4).toLowerCase(),val=Number($(id).value);if(!Number.isFinite(val))return;snapshot();i[k]=k==="w"?Math.min(room().w,Math.max(.1,val)):k==="h"?Math.min(room().d,Math.max(.1,val)):Math.max(0,Math.min(val,k==="x"?room().w-i.w:room().d-i.h));i.x=Math.min(i.x,Math.max(0,room().w-i.w));i.y=Math.min(i.y,Math.max(0,room().d-i.h));draw();updateProps();if(view==="3d")render3d()}));
$("material").addEventListener("change",()=>{const i=items.find(v=>v.id===selected);if(!i)return;snapshot();i.material=$("material").value;draw();if(view==="3d")render3d()});
$("applyRoom").onclick=()=>{const a=readRoomInputs();snapshot();roomState={...a};$("roomWidth").value=a.w;$("roomDepth").value=a.d;$("height").value=a.h;items=items.map(i=>{const x=Math.min(i.x,Math.max(0,a.w-i.w)),y=Math.min(i.y,Math.max(0,a.d-i.h));return{...i,x,y,w:i.type==="wall"&&i.h===0?Math.min(i.w,a.w-x):i.w,h:i.type==="wall"&&i.w===0?Math.min(i.h,a.d-y):i.h}});draw();setState("تم تحديث أبعاد الغرفة");if(view==="3d")render3d()};
$("fit").onclick=()=>{const a=room();zoom=Math.min((canvas.width-ORIGIN*2)/(a.w*UNIT),(canvas.height-ORIGIN*2)/(a.d*UNIT),1.35);draw()};
$("undo").onclick=()=>{if(history.length){future.push({items:clone(),room:room()});const prev=history.pop();items=prev.items;roomState={...prev.room};$("roomWidth").value=prev.room.w;$("roomDepth").value=prev.room.d;$("height").value=prev.room.h;selected=null;draw();updateProps();setState("تراجع")}};
$("redo").onclick=()=>{if(future.length){history.push({items:clone(),room:room()});const next=future.pop();items=next.items;roomState={...next.room};$("roomWidth").value=next.room.w;$("roomDepth").value=next.room.d;$("height").value=next.room.h;selected=null;draw();updateProps();setState("إعادة")}};
$("zoomIn").onclick=()=>{zoom=Math.min(2,zoom+.1);draw()};$("zoomOut").onclick=()=>{zoom=Math.max(.55,zoom-.1);draw()};
$("clear").onclick=()=>{if(confirm("هل تريد مسح جميع عناصر المخطط؟")){snapshot();items=[];selected=null;draw();updateProps();setState("مخطط فارغ")}};
function parseBrief(text){
 const clean=text.replace(/،/g," ").replace(/,/g,".");
 const dim=clean.match(/(\\d+(?:\\.\\d+)?)\\s*(?:متر)?\\s*[×xX*]\\s*(\\d+(?:\\.\\d+)?)/i);
 if(dim){return{w:Number(dim[1]),d:Number(dim[2]),source:"dimensions"}}
 const areaMatch=clean.match(/(?:مساحة\\s*)?(\\d+(?:\\.\\d+)?)\\s*(?:متر\\s*مربع|مترمربع|م²|م2|sqm|sq\\.?\\s*m)/i);
 const area=areaMatch?Number(areaMatch[1]):120;
 const ratio=1.2,w=Math.sqrt(area*ratio),d=area/w;
 return{w,d,area,source:areaMatch?"area":"default"};
}
function generate(){
 const brief=$("brief").value.trim();if(!brief)return;
 const parsed=parseBrief(brief),w=Math.max(2,Math.min(40,parsed.w)),d=Math.max(2,Math.min(40,parsed.d));
 const bedroomsMatch=brief.match(/([1-6])\\s*(?:غرف(?:ة)?\\s*نوم|bedrooms?)/i);
 const bedrooms=bedroomsMatch?Number(bedroomsMatch[1]):(/أربع|اربعة|four/.test(brief)?4:/ثلاث|three/.test(brief)?3:/غرفتين|غرفتا نوم|two bedrooms/.test(brief)?2:2);
 const style=$("designStyle")?.value||"modern";
 snapshot();roomState={w,d,h:readRoomInputs().h};$("roomWidth").value=w.toFixed(2);$("roomDepth").value=d.toFixed(2);$("height").value=roomState.h;
 items=[];
 const put=(type,x,y,ww,hh,label,material)=>{const maxX=Math.max(0,w-ww),maxY=Math.max(0,d-hh);items.push({id:String(Date.now()+Math.random()),type,x:snap(Math.max(0,Math.min(x,maxX))),y:snap(Math.max(0,Math.min(y,maxY))),w:ww,h:hh,material:material||"oak",label:label||type})};
 const sleepW=Math.min(2.4,Math.max(1.8,w*.22)),sleepH=1.9;
 const cols=Math.min(2,bedrooms),rows=Math.ceil(bedrooms/cols),gap=.35,zoneW=Math.min(w*.58,cols*sleepW+(cols+1)*gap),zoneD=Math.min(d*.62,rows*(sleepH+1.25)+gap);
 for(let n=0;n<bedrooms;n++){const col=n%cols,row=Math.floor(n/cols);put("bed",gap+col*(sleepW+gap),gap+row*(sleepH+1.25),sleepW,sleepH,"سرير "+(n+1),style==="luxury"?"fabric":"oak")}
 if(w>5.5&&d>5.5){
  const splitX=Math.min(w-2.2,Math.max(3.2,zoneW+.35));
  if(splitX<w-.5)put("wall",splitX,0,0,d*.72,"فاصل منطقة النوم","white");
  put("sofa",Math.min(w-2.5,splitX+.35),Math.min(d-1.1,d*.56),2.25,.9,"أريكة","fabric");
  put("table",Math.min(w-1.3,splitX+.65),Math.min(d-1,d*.69),1.1,.7,"طاولة وسط","stone");
  put("kitchen",Math.max(0,w-2.5),.2,2.3,.65,"مطبخ","stone");
 }else{
  put("sofa",.3,Math.max(.3,d*.55),Math.min(2.2,w-0.6),.8,"أريكة","fabric");
  put("table",Math.max(.2,w*.55),Math.max(.3,d*.55),Math.min(1,w-.4),.65,"طاولة","stone");
 }
 put("window",Math.max(.3,w/2-.8),.02,Math.min(1.6,w*.3),.12,"نافذة","glass");
 put("door",.2,Math.max(.2,d-.15),.9,.12,"باب","oak");
 put("plant",Math.max(.1,w-.8),Math.max(.1,d-.8),.5,.5,"نبات","fabric");
 selected=null;draw();updateProps();$("notes").textContent="تصميم تصوري بأسلوب "+({modern:"مودرن هادئ",luxury:"فاخر معاصر",minimal:"مينيمال",warm:"طبيعي دافئ"}[style]||"مودرن")+" · "+w.toFixed(2)+" × "+d.toFixed(2)+" م · مساحة "+(w*d).toFixed(2)+" م² · "+bedrooms+" غرف نوم. هذا اقتراح أولي قابل للتحرير، وليس مخططاً تنفيذياً.";setState("تم إنشاء تصور أولي بمقاسات مضبوطة");if(view==="3d")render3d();
}
$("generate").onclick=generate;
$("voice").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("voice-status").textContent="التعرف الصوتي غير مدعوم في هذا المتصفح.";return}if(recognition){recognition.stop();return}recognition=new SR();recognition.lang="ar-SA";recognition.interimResults=true;$("voice-status").textContent="جارٍ الاستماع...";recognition.onresult=e=>{let s="";for(let n=e.resultIndex;n<e.results.length;n++)s+=e.results[n][0].transcript;$("brief").value=s};recognition.onerror=e=>$("voice-status").textContent="تعذر التعرف على الصوت: "+e.error;recognition.onend=()=>{recognition=null;$("voice-status").textContent="اكتمل تحويل الصوت إلى نص";if($("brief").value.trim())generate()};recognition.start()};
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("svg").onclick=()=>{const a=room(),parts=items.map(i=>i.type==="wall"?'<line x1="'+(40+i.x*45)+'" y1="'+(40+i.y*45)+'" x2="'+(40+(i.x+i.w)*45)+'" y2="'+(40+(i.y+i.h)*45)+'" stroke="#34465a" stroke-width="7"/>':'<rect x="'+(40+i.x*45)+'" y="'+(40+i.y*45)+'" width="'+(i.w*45)+'" height="'+(i.h*45)+'" rx="3" fill="'+(colors[i.type]||"#bbb")+'" stroke="#26394e"/>').join("");download("archivision-plan.svg",'<svg xmlns="http://www.w3.org/2000/svg" width="'+(80+a.w*45)+'" height="'+(80+a.d*45)+'"><rect x="40" y="40" width="'+(a.w*45)+'" height="'+(a.d*45)+'" fill="#f7f4ee" stroke="#26394e" stroke-width="8"/>'+parts+'</svg>',"image/svg+xml")};
$("json").onclick=()=>download("archivision-project.json",JSON.stringify({version:2,brief:$("brief").value,room:room(),items,visual:visualSettings()},null,2),"application/json");
$("save").onclick=()=>{localStorage.setItem("archivision-v2",JSON.stringify({brief:$("brief").value,room:room(),items,visual:visualSettings()}));setState("تم الحفظ على هذا الجهاز")};
function makeSurfaceTexture(THREE,kind){
 const c=document.createElement("canvas");c.width=512;c.height=512;const g=c.getContext("2d");
 const fill=(v)=>{g.fillStyle=v;g.fillRect(0,0,512,512)};
 if(kind==="wood"||kind==="oak"){
  fill("#ad8057");for(let n=0;n<95;n++){const y=(n*37)%512;g.strokeStyle=n%4?"rgba(65,37,19,.13)":"rgba(238,198,145,.28)";g.lineWidth=n%7===0?3:1;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(140,y-8,330,y+9,512,y-3);g.stroke()}
 }else if(kind==="marble"||kind==="stone"){
  fill("#ddd8ce");for(let n=0;n<23;n++){g.strokeStyle=n%3?"rgba(120,115,108,.18)":"rgba(255,255,255,.65)";g.lineWidth=1+(n%3);g.beginPath();g.moveTo((n*71)%512,0);g.bezierCurveTo((n*43)%512,150,(n*97)%512,330,(n*29)%512,512);g.stroke()}
 }else if(kind==="tile"){
  fill("#cbbda7");g.strokeStyle="rgba(95,83,68,.28)";g.lineWidth=4;for(let x=0;x<=512;x+=128){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke()}for(let y=0;y<=512;y+=128){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
 }else if(kind==="fabric"){
  fill("#bda88f");for(let n=0;n<512;n+=5){g.strokeStyle="rgba(255,255,255,.12)";g.beginPath();g.moveTo(n,0);g.lineTo(n,512);g.stroke();g.strokeStyle="rgba(66,53,41,.09)";g.beginPath();g.moveTo(0,n);g.lineTo(512,n);g.stroke()}
 }else{
  fill("#c9c5bd");for(let n=0;n<1800;n++){const x=(n*73)%512,y=(n*137)%512;g.fillStyle=n%2?"rgba(255,255,255,.08)":"rgba(60,60,60,.045)";g.fillRect(x,y,2,2)}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);return t;
}
function colorFor(i){return ({oak:0xffffff,stone:0xffffff,fabric:0xffffff,glass:0xffffff,dark:0xffffff,white:0xffffff})[i.material]||0xffffff}
function visualSettings(){return{floor:$("floorMaterial").value,wall:$("wallMaterial").value,temperature:$("lightTemperature").value,intensity:Number($("lightIntensity").value)||1.5,ceiling:$("showCeiling").checked}}
["floorMaterial","wallMaterial","lightTemperature","lightIntensity","showCeiling"].forEach(id=>$(id).addEventListener("change",()=>{if(view==="3d")render3d();setState("تم تحديث الخامات والإضاءة")}));
async function render3d(){const host=$("stage");if(threeCleanup){threeCleanup();threeCleanup=null}host.innerHTML="";try{const THREE=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"),{OrbitControls}=await import("https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js");const a=room(),v=visualSettings(),scene=new THREE.Scene();scene.background=new THREE.Color(0x18283b);const camera=new THREE.PerspectiveCamera(48,Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight),.1,500);camera.position.set(a.w*1.25,a.h*2.7,a.d*1.35);const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.append(renderer.domElement);const tempColor=({warm:0xffc58a,neutral:0xffe5c4,cool:0xc9ddff})[v.temperature]||0xffe5c4;scene.add(new THREE.HemisphereLight(tempColor,0x596777,.85*v.intensity));const sun=new THREE.DirectionalLight(tempColor,1.15*v.intensity);sun.position.set(a.w*.45,a.h*3,a.d*.4);sun.castShadow=true;scene.add(sun);const floorKinds={wood:"wood",marble:"marble",concrete:"concrete",tile:"tile"};const floorKind=floorKinds[v.floor]||"wood";const floor=new THREE.Mesh(new THREE.PlaneGeometry(a.w,a.d),new THREE.MeshStandardMaterial({map:makeSurfaceTexture(THREE,floorKind),color:0xffffff,roughness:v.floor==="marble"?.28:.82}));floor.rotation.x=-Math.PI/2;floor.position.set(a.w/2,0,a.d/2);floor.receiveShadow=true;scene.add(floor);
const wallColors={warm:0xe9e3d8,sand:0xcbb99e,cool:0xcbd2d9,dark:0x535b65};const wallMat=new THREE.MeshStandardMaterial({color:wallColors[v.wall]||wallColors.warm,map:makeSurfaceTexture(THREE,"concrete"),roughness:.88});const wall=(x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m)};const t=.14,H=a.h;wall(a.w/2,H/2,0,a.w,H,t);wall(a.w/2,H/2,a.d,a.w,H,t);wall(0,H/2,a.d/2,t,H,a.d);wall(a.w,H/2,a.d/2,t,H,a.d);if(v.ceiling){const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(a.w,a.d),new THREE.MeshStandardMaterial({color:wallColors[v.wall]||wallColors.warm,side:THREE.DoubleSide,roughness:.95}));ceiling.rotation.x=Math.PI/2;ceiling.position.set(a.w/2,H,a.d/2);scene.add(ceiling);}
items.forEach(i=>{if(i.type==="wall"){const length=Math.hypot(i.w,i.h),angle=Math.atan2(i.h,i.w),m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.1,length),H*.85,i.thickness||.14),wallMat);m.position.set(i.x+i.w/2,H*.425,i.y+i.h/2);m.rotation.y=-angle;m.castShadow=true;m.receiveShadow=true;scene.add(m);return}const mat=new THREE.MeshStandardMaterial({color:i.type==="plant"?0x65936c:i.type==="window"?0x82c5d7:i.type==="door"?0x9b744f:colorFor(i),map:makeSurfaceTexture(THREE,i.material==="oak"?"wood":i.material==="stone"?"marble":i.material==="fabric"?"fabric":"concrete"),roughness:i.material==="glass"?.2:i.material==="stone"?.32:.82,metalness:i.material==="glass"?.15:0});let height=i.type==="plant"?.75:i.type==="kitchen"?.9:i.type==="bed"?.45:i.type==="door"?H*.8:i.type==="window"?1.1:.65;const geom=new THREE.BoxGeometry(i.w,height,i.h);const mesh=new THREE.Mesh(geom,mat);mesh.position.set(i.x+i.w/2,height/2,i.y+i.h/2);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 const detail=(geo,material,x,y,z)=>{const part=new THREE.Mesh(geo,material);part.position.set(x,y,z);part.castShadow=true;part.receiveShadow=true;scene.add(part)};
 if(i.type==="bed"){
  const linen=new THREE.MeshStandardMaterial({map:makeSurfaceTexture(THREE,"fabric"),color:0xffffff,roughness:.95});
  detail(new THREE.BoxGeometry(i.w*.88,.16,i.h*.72),linen,i.x+i.w/2,height+.07,i.y+i.h*.52);
  detail(new THREE.BoxGeometry(i.w*.36,.12,i.h*.22),new THREE.MeshStandardMaterial({color:0xf0ece4,roughness:1}),i.x+i.w*.28,height+.2,i.y+i.h*.18);
  detail(new THREE.BoxGeometry(i.w*.36,.12,i.h*.22),new THREE.MeshStandardMaterial({color:0xf0ece4,roughness:1}),i.x+i.w*.70,height+.2,i.y+i.h*.18);
 }else if(i.type==="sofa"){
  const upholstery=new THREE.MeshStandardMaterial({map:makeSurfaceTexture(THREE,"fabric"),color:0xffffff,roughness:1});
  detail(new THREE.BoxGeometry(i.w*.82,.18,i.h*.72),upholstery,i.x+i.w/2,height+.04,i.y+i.h*.57);
  detail(new THREE.BoxGeometry(i.w*.88,.55,.16),upholstery,i.x+i.w/2,height+.27,i.y+i.h*.92);
  detail(new THREE.BoxGeometry(.16,.48,i.h*.9),upholstery,i.x+.08,height+.22,i.y+i.h/2);
  detail(new THREE.BoxGeometry(.16,.48,i.h*.9),upholstery,i.x+i.w-.08,height+.22,i.y+i.h/2);
 }else if(i.type==="table"){
  const legMat=new THREE.MeshStandardMaterial({color:0x594431,roughness:.65});
  for(const dx of [.12,i.w-.12])for(const dz of [.12,i.h-.12])detail(new THREE.BoxGeometry(.07,.55,.07),legMat,i.x+dx,.275,i.y+dz);
 }else if(i.type==="kitchen"){
  const top=new THREE.MeshStandardMaterial({map:makeSurfaceTexture(THREE,"marble"),color:0xffffff,roughness:.28});
  detail(new THREE.BoxGeometry(i.w+.04,.08,i.h+.05),top,i.x+i.w/2,height+.05,i.y+i.h/2);
 }
});
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(a.w/2,0,a.d/2);controls.enableDamping=true;const resize=()=>{if(!host.isConnected)return;camera.aspect=Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight);camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)};window.addEventListener("resize",resize);let frame;const loop=()=>{frame=requestAnimationFrame(loop);controls.update();renderer.render(scene,camera)};loop();threeCleanup=()=>{cancelAnimationFrame(frame);window.removeEventListener("resize",resize);controls.dispose();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose?.();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}})}}catch(err){host.textContent="تعذر تشغيل عرض 3D. تحقق من اتصال الإنترنت ودعم WebGL.";console.error(err)}}
function switchView(next){view=next;document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("plan").classList.toggle("hidden",view!=="2d");$("stage").classList.toggle("hidden",view!=="3d");if(view==="3d")render3d();else if(threeCleanup){threeCleanup();threeCleanup=null}}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>switchView(b.dataset.view));
try{const saved=JSON.parse(localStorage.getItem("archivision-v2")||"null");if(saved){$("brief").value=saved.brief||"";if(saved.room){roomState={w:Number(saved.room.w)||10,d:Number(saved.room.d)||12,h:Number(saved.room.h)||3};$("roomWidth").value=roomState.w;$("roomDepth").value=roomState.d;$("height").value=roomState.h}items=Array.isArray(saved.items)?saved.items:[];if(saved.visual){$("floorMaterial").value=saved.visual.floor||"wood";$("wallMaterial").value=saved.visual.wall||"warm";$("lightTemperature").value=saved.visual.temperature||"neutral";$("lightIntensity").value=saved.visual.intensity||1.5;$("showCeiling").checked=!!saved.visual.ceiling}}}catch(e){console.warn("تعذر استعادة المشروع المحفوظ",e)}
draw();updateProps();$("fit").click();
})();