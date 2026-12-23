import * as T from './three.module.min.js';
import {createShoe} from './shoe-model.js';
import {softwareRenderer} from './software-3d.js';
const lab=document.querySelector('.motion-lab'),stage=document.querySelector('#labStage'),view=document.querySelector('#shoeView'),pause=document.querySelector('#labPause'),angle=document.querySelector('#labAngle'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const pins=[...lab.querySelectorAll('.lab-pin')];
const chapters=[{title:'LAYERED IN MOTION.',copy:'An open-mesh upper meets a layered, sculptural silhouette.'},{title:'A SCULPTED PROFILE.',copy:'Explore the contoured foam midsole and segmented rubber tread.'},{title:'A FLASH OF VOLT.',copy:'Lime detailing energises the chalk and charcoal palette.'}];
function choose(n){lab.dataset.chapter=String(n);document.querySelector('#labCount').textContent='0'+(n+1)+' — 03';document.querySelector('#labFeature').textContent=chapters[n].title;document.querySelector('#labCopy').textContent=chapters[n].copy;pins.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.classList.toggle('active',i===n)})}
pins.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));choose(0);
let paused=reduce.matches;
function updatePause(){lab.classList.toggle('lab-paused',paused);pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Play Motion Lab animation':'Pause Motion Lab animation');pause.textContent=paused?'▶':'Ⅱ'}
pause.addEventListener('click',()=>{paused=!paused;updatePause()});reduce.addEventListener('change',()=>{if(reduce.matches){paused=true;updatePause()}});updatePause();
document.querySelector('#labShop').addEventListener('click',()=>detail(1));
try{
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,1,-1,.1,50);
 let renderer;
 try {renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;view.appendChild(renderer.domElement);}
 catch(e){renderer=softwareRenderer(view);}
 scene.add(new T.HemisphereLight(0xe6f4ff,0x555a4b,2.0));
 for(let [x,y,z,c,p] of [[3,5,4,0xfff4e1,3.25],[-4,3,-3,0xb9d9ed,2.9],[-2,1,4,0xd9eaff,1.45],[1,-3,2,0xadb7ac,.65]]){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
 const {group,anchors}=createShoe();scene.add(group);let yaw=.36,pitch=.20,drag=null,frame=0,ready=false;
 function render(){frame=0;const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;const aspect=w/h,d=8;camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,.09,0);camera.updateMatrixWorld();
 let bx=0,by=0;
 for(let x of [-1.76,1.76])for(let y of [-.64,.93])for(let z of [-.65,.65]){let p=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);bx=Math.max(bx,Math.abs(p.x));by=Math.max(by,Math.abs(p.y));}
 const halfW=Math.max(2.04,bx*1.15,aspect*by*1.14,aspect*.99),halfH=halfW/aspect;
 camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();renderer.render(scene,camera);
 // Project actual mesh-space anchors onto the screen, mirrored to the facing side.
 let coords=anchors.map((p,i)=>{let a=p.clone();a.z*=Math.cos(yaw)>=0?1:-1;a.y+=group.position.y;let v=a.project(camera);return {x:Math.max(12,Math.min(88,(v.x+1)*50)),y:Math.max(12,Math.min(88,(1-v.y)*50))}});
 // Keep touch targets distinct in near-end-on views by separating projected markers.
 const min= Math.min(19,Math.max(7,100*48/w));for(let pass=0;pass<4;pass++)for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let a=coords[i],b=coords[j],dx=b.x-a.x,dy=(b.y-a.y)*h/w,d=Math.hypot(dx,dy);if(d<min){let q=(min-d)/2+.1,nx=d>.01?dx/d:1,ny=d>.01?dy/d:0;a.x-=nx*q;b.x+=nx*q;a.y-=ny*q*w/h;b.y+=ny*q*w/h;}}
 coords.forEach((p,i)=>{pins[i].style.left=Math.max(8,Math.min(92,p.x))+'%';pins[i].style.top=Math.max(10,Math.min(90,p.y))+'%'});
 angle.textContent=((Math.round(yaw*180/Math.PI)%360+360)%360)+'°';view.dataset.yaw=yaw.toFixed(3);view.dataset.pitch=pitch.toFixed(3);
 if(!ready){ready=true;lab.classList.add('is-3d');view.dataset.renderer=renderer.software?'canvas-3d':'webgl';}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 function resize(){renderer.setSize(view.clientWidth,view.clientHeight,false);schedule()}
 new ResizeObserver(resize).observe(view);resize();
 view.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};view.setPointerCapture(e.pointerId);view.classList.add('dragging');});
 view.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;yaw=drag.yaw-(e.clientX-drag.x)*.013;pitch=Math.max(-1.48,Math.min(1.48,drag.pitch+(e.clientY-drag.y)*.011));schedule()});
 function end(){drag=null;view.classList.remove('dragging')}view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);view.addEventListener('lostpointercapture',end);
 view.addEventListener('keydown',e=>{const actions={ArrowLeft:()=>yaw-=.17,ArrowRight:()=>yaw+=.17,ArrowUp:()=>pitch=Math.min(1.48,pitch+.17),ArrowDown:()=>pitch=Math.max(-1.48,pitch-.17),Home:()=>{yaw=.36;pitch=.20}};if(actions[e.key]){e.preventDefault();actions[e.key]();schedule()}});
 view.addEventListener('dblclick',()=>{yaw=.36;pitch=.20;schedule()});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lab.classList.remove('is-3d');document.querySelector('#labFallback').hidden=false;view.dataset.renderer='fallback';});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{ready=false;document.querySelector('#labFallback').hidden=true;resize()});
}catch(err){console.warn('3D viewer unavailable',err);document.querySelector('#labFallback').hidden=false;view.dataset.renderer='fallback';view.removeAttribute('tabindex');angle.textContent='PHOTO';}
