import './style.css';

const $ = (id) => document.getElementById(id);
const lib = window.LiquidGlass;
const LiquidGlass = lib?.LiquidGlass || lib;
const PARAM_DEFS = lib?.PARAM_DEFS || {
  blurAmount:{type:'number',default:0,min:0,max:1},
  refraction:{type:'number',default:.69,min:0,max:2},
  chromAberration:{type:'number',default:.05,min:0,max:1},
  edgeHighlight:{type:'number',default:.05,min:0,max:2},
  specular:{type:'number',default:0,min:0,max:2},
  fresnel:{type:'number',default:1,min:0,max:2},
  distortion:{type:'number',default:0,min:0,max:1},
  cornerRadius:{type:'number',default:65,min:0,max:400},
  zRadius:{type:'number',default:40,min:1,max:200},
  opacity:{type:'number',default:1,min:0,max:1},
  saturation:{type:'number',default:0,min:-1,max:1},
  tintStrength:{type:'number',default:0,min:0,max:1},
  brightness:{type:'number',default:0,min:-.5,max:.5},
  shadowOpacity:{type:'number',default:.3,min:0,max:1},
  shadowSpread:{type:'number',default:10,min:0,max:200},
  shadowOffsetY:{type:'number',default:1,min:-200,max:200},
  floating:{type:'boolean',default:false},button:{type:'boolean',default:false},
  bevelMode:{type:'enum',default:0,values:[0,1]}
};
const params=Object.fromEntries(Object.entries(PARAM_DEFS).map(([k,v])=>[k,v.default]));
const stage=$('stage'), backdrop=$('backdrop'), ctx=backdrop.getContext('2d');
let image=null,glass=null,shape='round',scale=1,offsetX=0,offsetY=0,zoom=1,grid=true,customPoints=[];
let objectWidth=520,objectHeight=520;
const radius=()=>shape==='circle'||shape==='pill'?Math.min(objectWidth,objectHeight)/2:shape==='square'?0:shape==='rect'?18:Number($('radius').value);
function path(c,w,h){if(shape==='custom'&&customPoints.length>2){c.beginPath();customPoints.forEach((p,i)=>i?c.lineTo(p.x*w,p.y*h):c.moveTo(p.x*w,p.y*h));c.closePath();}else{c.beginPath();c.roundRect(0,0,w,h,Math.min(radius(),w/2,h/2));}}
function freshTexture(){if(!glass)return;const snap=document.createElement('canvas');snap.width=backdrop.width;snap.height=backdrop.height;snap.getContext('2d').drawImage(backdrop,0,0);glass.setBackground(snap);}
function draw(){const r=stage.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(backdrop.width!==w||backdrop.height!==h){backdrop.width=w;backdrop.height=h;}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);if(image){const fit=$('imageFit').value==='contain'?Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight):Math.max(r.width/image.naturalWidth,r.height/image.naturalHeight);const s=fit*scale,dw=image.naturalWidth*s,dh=image.naturalHeight*s,dx=(r.width-dw)/2+offsetX*r.width/100,dy=(r.height-dh)/2+offsetY*r.height/100;ctx.save();path(ctx,r.width,r.height);ctx.clip();ctx.drawImage(image,dx,dy,dw,dh);ctx.restore();}freshTexture();}
function refresh(){if(!glass)return;const r=stage.getBoundingClientRect();glass.set({...params,cornerRadius:radius()});Object.assign(glass.element.style,{width:r.width+'px',height:r.height+'px',left:'0px',top:'0px',borderRadius:radius()+'px'});glass.element.style.clipPath=shape==='custom'&&customPoints.length>2?'polygon('+customPoints.map(p=>p.x*100+'% '+p.y*100+'%').join(',')+')':'';}
function update(){draw();refresh();}
function setShape(s){shape=s;document.querySelectorAll('.shape-choice').forEach(b=>b.classList.toggle('selected',b.dataset.shape===s));$('radiusControl').style.opacity=['round','custom'].includes(s)?'1':'.45';if(s==='custom')customPoints=[{x:.5,y:0},{x:.9,y:.2},{x:1,y:.62},{x:.68,y:1},{x:.18,y:.82},{x:0,y:.35}];update();}
function buildControls(){const host=$('engineControls');for(const [key,d] of Object.entries(PARAM_DEFS)){const wrap=document.createElement('div');if(d.type==='number'){const step=d.max-d.min<=4?.01:1;wrap.className='engine-control';wrap.innerHTML='<label><span>'+key+'</span><output>'+Number(d.default).toFixed(step<1?2:0)+'</output></label><input type="range" min="'+d.min+'" max="'+d.max+'" step="'+step+'" value="'+d.default+'">';const input=wrap.querySelector('input'),out=wrap.querySelector('output');input.addEventListener('input',()=>{params[key]=Number(input.value);out.value=params[key].toFixed(step<1?2:0);glass?.set({[key]:params[key]});});}else if(d.type==='boolean'){wrap.innerHTML='<label class="engine-check"><input type="checkbox" '+(d.default?'checked':'')+'><span>'+key+'</span></label>';wrap.querySelector('input').addEventListener('change',e=>{params[key]=e.target.checked;glass?.set({[key]:params[key]});});}else{wrap.innerHTML='<label>'+key+'</label><select class="engine-select">'+d.values.map(v=>'<option value="'+v+'" '+(v===d.default?'selected':'')+'>'+(v===0?'Biconvex pill':'Dome / magnifier')+'</option>').join('')+'</select>';wrap.querySelector('select').addEventListener('change',e=>{params[key]=Number(e.target.value);glass?.set({[key]:params[key]});});}host.appendChild(wrap);}}
function createGlass(){try{if(!LiquidGlass)throw new Error('Motor Liquid Glass não carregou. Verifique a conexão com a internet.');glass=new LiquidGlass({stage,width:stage.clientWidth,height:stage.clientHeight,renderer:'webgl',x:0,y:0,maxDpr:2,...params,cornerRadius:radius()});stage.appendChild(glass.element);glass.content.innerHTML='';$('engineStatus').textContent='MOTOR: '+String(glass.mode||'WEBGL').toUpperCase()+' · '+String(glass.tier||'REALTIME').toUpperCase();refresh();}catch(e){$('engineStatus').textContent='MOTOR INDISPONÍVEL';console.error(e);}}
function loadImage(file){if(!file)return;const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{image=img;scale=1;offsetX=offsetY=0;update();$('stageHint').style.display='none';$('selectionStatus').textContent='Imagem carregada · textura atualizada';URL.revokeObjectURL(url);};img.onerror=()=>{URL.revokeObjectURL(url);alert('Não foi possível abrir esta imagem.');};img.src=url;}
$('imageUpload').addEventListener('change',e=>loadImage(e.target.files[0]));$('uploadQuick').addEventListener('click',()=>$('imageUpload').click());$('addPhoto').addEventListener('click',()=>$('imageUpload').click());
document.querySelectorAll('.shape-choice').forEach(b=>b.addEventListener('click',()=>setShape(b.dataset.shape)));
$('radius').addEventListener('input',e=>{$('radiusValue').value=e.target.value+' px';params.cornerRadius=Number(e.target.value);update();});
$('width').addEventListener('change',e=>{objectWidth=Math.max(100,Math.min(900,Number(e.target.value)||520));$('width').value=objectWidth;stage.style.width=Math.min(72,objectWidth/7.2)+'%';update();});
$('height').addEventListener('change',e=>{objectHeight=Math.max(100,Math.min(900,Number(e.target.value)||520));$('height').value=objectHeight;stage.style.aspectRatio=objectWidth+'/'+objectHeight;update();});
$('imageScale').addEventListener('input',e=>{scale=Number(e.target.value)/100;$('imageScaleValue').value=e.target.value+'%';draw();});
$('imageX').addEventListener('input',e=>{offsetX=Number(e.target.value);$('imageXValue').value=e.target.value;draw();});
$('imageY').addEventListener('input',e=>{offsetY=Number(e.target.value);$('imageYValue').value=e.target.value;draw();});
$('imageFit').addEventListener('change',draw);
$('boardBg').addEventListener('change',e=>{stage.parentElement.style.backgroundColor=e.target.value==='dark'?'#20232a':e.target.value==='transparent'?'#111216':'#101116';});
$('gridToggle').addEventListener('click',()=>{grid=!grid;stage.parentElement.classList.toggle('no-grid',!grid);$('gridToggle').classList.toggle('on',grid);});
function setZoom(v){zoom=Math.max(.5,Math.min(1.5,v));stage.style.transform='scale('+zoom+')';$('zoomLabel').textContent=Math.round(zoom*100)+'%';}
$('zoomIn').addEventListener('click',()=>setZoom(zoom+.1));$('zoomOut').addEventListener('click',()=>setZoom(zoom-.1));$('fitCanvas').addEventListener('click',()=>setZoom(1));
document.querySelectorAll('.tool[data-tool]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tool').forEach(t=>t.classList.remove('active'));b.classList.add('active');$('selectionStatus').textContent='Ferramenta '+b.dataset.tool+' selecionada';}));
$('resetAll').addEventListener('click',()=>{for(const [k,d] of Object.entries(PARAM_DEFS)){params[k]=d.default;glass?.set({[k]:d.default});}setShape('round');$('radius').value=84;$('radiusValue').value='84 px';scale=1;offsetX=offsetY=0;$('imageScale').value=100;$('imageX').value=$('imageY').value=0;update();});
async function exportPng(){if(!image){alert('Carregue uma imagem antes de exportar.');return;}const btn=$('exportPng'),label=btn.textContent;btn.disabled=true;btn.textContent='RENDERIZANDO…';let eg=null,es=null;try{const size=2048,base=document.createElement('canvas');base.width=backdrop.width;base.height=backdrop.height;base.getContext('2d').drawImage(backdrop,0,0);const r=stage.getBoundingClientRect();es=document.createElement('div');es.style.cssText='position:fixed;left:-12000px;top:0;width:'+r.width+'px;height:'+r.height+'px;overflow:hidden;';document.body.appendChild(es);eg=new LiquidGlass({stage:es,background:base,width:r.width,height:r.height,x:0,y:0,maxDpr:2,renderer:'webgl',...params,cornerRadius:radius(),floating:false,button:false});es.appendChild(eg.element);eg.element.style.width=r.width+'px';eg.element.style.height=r.height+'px';if(shape==='custom'&&customPoints.length>2)eg.element.style.clipPath='polygon('+customPoints.map(p=>p.x*100+'% '+p.y*100+'%').join(',')+')';await eg.setBackground(base);const pool=eg._pool;if(!pool?.gl)throw new Error('WebGL indisponível para exportar.');pool.markDirty();pool.flush(performance.now()/1000);const gl=pool.gl;gl.finish();const w=pool.canvas.width,h=pool.canvas.height,pixels=new Uint8Array(w*h*4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);const overlay=document.createElement('canvas');overlay.width=w;overlay.height=h;const oc=overlay.getContext('2d'),frame=oc.createImageData(w,h);for(let y=0;y<h;y++){const sr=(h-1-y)*w*4,dr=y*w*4;for(let x=0;x<w;x++){const si=sr+x*4,di=dr+x*4,a=pixels[si+3];frame.data[di+3]=a;if(a){const k=255/a;frame.data[di]=Math.min(255,Math.round(pixels[si]*k));frame.data[di+1]=Math.min(255,Math.round(pixels[si+1]*k));frame.data[di+2]=Math.min(255,Math.round(pixels[si+2]*k));}}}oc.putImageData(frame,0,0);const out=document.createElement('canvas');out.width=out.height=size;const c=out.getContext('2d');c.save();path(c,size,size);c.clip();c.drawImage(base,0,0,size,size);c.drawImage(overlay,0,0,size,size);c.restore();const blob=await new Promise((res,rej)=>out.toBlob(b=>b?res(b):rej(new Error('Falha ao criar PNG.')),'image/png'));const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='glass-studio-icon-2K.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('selectionStatus').textContent='PNG 2K exportado com Liquid Glass.';}catch(e){console.error(e);alert('Falha na exportação: '+(e.message||e));}finally{eg?.destroy();es?.remove();btn.disabled=false;btn.textContent=label;}}
$('exportPng').addEventListener('click',exportPng);window.addEventListener('resize',()=>{if(glass)update();});buildControls();createGlass();draw();
