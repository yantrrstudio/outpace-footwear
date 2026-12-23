import * as T from './three.module.min.js';
// Original procedural sneaker: all visible surfaces are three-dimensional meshes.
const V=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const knots=[[-1.61,.018,.16,.34],[-1.53,.29,.26,.72],[-1.37,.44,.28,.93],[-1.1,.46,.26,.90],[-.8,.43,.25,.77],[-.5,.43,.24,.89],[-.22,.47,.22,1.02],[.04,.50,.19,.88],[.4,.53,.16,.69],[.78,.55,.14,.52],[1.12,.50,.15,.41],[1.41,.34,.22,.33],[1.57,.12,.28,.22],[1.61,.015,.30,.09]];
function section(x){let i=0;while(i<knots.length-2&&x>knots[i+1][0])i++;let p=knots[i],q=knots[i+1],t=clamp((x-p[0])/(q[0]-p[0]),0,1);return [1,2,3].map(k=>{let a=knots[Math.max(0,i-1)],b=knots[Math.min(knots.length-1,i+2)],m=(q[k]-a[k])/(q[0]-a[0])*(q[0]-p[0]),n=(b[k]-p[k])/(b[0]-p[0])*(q[0]-p[0]);return (2*t**3-3*t*t+1)*p[k]+(t**3-2*t*t+t)*m+(-2*t**3+3*t*t)*q[k]+(t**3-t*t)*n})}
function gap(x){let t=(x+.92)/.55;return Math.abs(t)<1?.87*Math.sqrt(1-t*t):0;}
function upper(x,a,raise=0){
 let [w,b,h]=section(x),sin=Math.sin(a);
 return V(x,b+h*Math.pow(Math.max(0,sin),.83)+raise*sin,(w+raise)*Math.cos(a)*(1-.10*Math.pow(Math.max(0,sin),2)));
}
function makeTexture(kind){
 let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d');let seed=7;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 g.fillStyle=kind==='mesh'?'#ddd9ca':'#c8c8c8';g.fillRect(0,0,256,256);
 if(kind==='mesh'){for(let y=-16;y<272;y+=16)for(let x=-16;x<272;x+=16){const xx=x+((y/16)&1)*8;g.fillStyle='#716f65';g.beginPath();g.ellipse(xx+8,y+8,3.6,5,Math.PI/3,0,PI*2);g.fill();g.strokeStyle='#eeeae0';g.lineWidth=2.3;g.beginPath();g.moveTo(xx,y+12);g.lineTo(xx+8,y+1);g.lineTo(xx+16,y+12);g.stroke();}}
 for(let i=0;i<16500;i++){let v=Math.floor(rand()*85+135);g.fillStyle='rgba('+v+','+v+','+v+',.16)';g.fillRect(rand()*256,rand()*256,1+rand()*1.6,1+rand()*1.6)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='mesh'?10:8,kind==='mesh'?6:4);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function createShoe(){
 const group=new T.Group(), knit=makeTexture('mesh'),grain=makeTexture('grain');
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.83,metalness:0,side:T.DoubleSide,...extra});
 const mesh=mat(0xffffff,{map:knit,bumpMap:knit,bumpScale:.027}),chalk=mat(0xded8cb,{bumpMap:grain,bumpScale:.016}), foam=mat(0xe0dccd,{roughness:.67,bumpMap:grain,bumpScale:.008}),cream=mat(0xf5f1e7),dark=mat(0x292d2d,{bumpMap:grain,bumpScale:.014}),rubber=mat(0x252827,{roughness:.9,bumpMap:grain,bumpScale:.025}),volt=mat(0xcaff24,{roughness:.57}),seam=mat(0xa7a598),black=mat(0x121617),lace=mat(0xe3e0d4,{bumpMap:grain,bumpScale:.008});
 function add(geo,material){let m=new T.Mesh(geo,material);group.add(m);return m;}
 function surface(nx,ny,fn,material){let p=[],uv=[],ix=[];for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){let v=fn(i/nx,j/ny);p.push(v.x,v.y,v.z);uv.push(i/nx,j/ny)}for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){let a=i*(ny+1)+j,b=a+ny+1;ix.push(a,b,a+1,b,b+1,a+1)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return add(g,material)}
 function tube(points,r,material,closed=false,sides=9){let curve=new T.CatmullRomCurve3(points,closed);return add(new T.TubeGeometry(curve,Math.max(18,points.length*4),r,sides,closed),material)}
 // Continuous left and right shells, open heel collar with dark lining.
 for(let s of [1,-1]){
 surface(96,24,(u,v)=>{let x=-1.61+3.22*u,a=v*(PI/2-gap(x));return upper(x,s===1?a:PI-a)},mesh);
 surface(58,12,(u,v)=>{let x=-1.47+1.1*u,a=PI/2-gap(x),p=upper(x,s===1?a:PI-a);return V(p.x,p.y*(1-v)+.35*v,p.z*(1-.46*v))},black);
 let rim=[];for(let i=0;i<=44;i++){let x=-1.47+1.1*i/44,a=PI/2-gap(x);rim.push(upper(x,s===1?a:PI-a,.018))}tube(rim,.052,dark);
 }
 // Thick, sculpted multi-layer outsole, separately modeled tread.
 const perimeter=(a,scale=1)=>{let x=1.66*Math.cos(a),w=section(clamp(x,-1.61,1.61))[0]+.075;let z=Math.sign(Math.sin(a))*w*Math.pow(Math.abs(Math.sin(a)),.24);return V(x*scale,0,z*scale)};
 function soleLayer(levels,material){return surface(100,levels.length-1,(u,v)=>{let l=levels[Math.round(v*(levels.length-1))],p=perimeter(u*PI*2,l[0]),x=p.x;
 let lift=.10*Math.pow(clamp((x-.90)/.76,0,1),2)+.035*Math.pow(clamp((-x-1.20)/.46,0,1),2);
 let wave=.025*Math.sin(5*x)+.017*Math.cos(9*x);
 return V(p.x,l[1]+lift+wave*l[2],p.z)},material)}
 soleLayer([[.86,-.076,0],[.99,-.065,.4],[1.045,-.01,1],[1.035,.059,.7],[.97,.086,.4]],rubber);
 soleLayer([[.98,.054,.6],[1.043,.087,1],[1.034,.145,1],[1.015,.207,.7],[.94,.285,.22]],foam);
 soleLayer([[.94,.266,.1],[.94,.296,.1],[.92,.309,0]],chalk);
 // Close sole from below, and fill upper opening bottom.
 surface(80,10,(u,v)=>{let p=perimeter(u*2*PI,.91*v);return V(p.x,-.074,p.z)},rubber);
 for(let i=0;i<13;i++){let x=-1.34+i*.22,w=section(x)[0];for(let s of [-1,1]){let lug=add(new T.BoxGeometry(.145,.074,w*.66,1,1,1),rubber);lug.position.set(x,-.084,s*(w*.55));lug.rotation.y=s*.20;let slit=add(new T.BoxGeometry(.021,.009,w*.53),dark);slit.position.set(x,-.125,s*w*.55);slit.rotation.y=s*.20;}}
 // Side applique: leather bands, zig-zag charcoal cage and lime detailing.
 function strip(s,x0,x1,lo,hi,material,bump=.018){
 let a=(x,v)=>{let t=(x-x0)/(x1-x0);return lo(t)*(1-v)+hi(t)*v;};
 surface(48,8,(u,v)=>{let x=x0+(x1-x0)*u,aa=a(x,v);return upper(x,s===1?aa:PI-aa,bump)},material);
 for(let v of [0,1]){let pts=[];for(let i=1;i<39;i++){let x=x0+(x1-x0)*i/40,aa=a(x,v);pts.push(upper(x,s===1?aa:PI-aa,bump+.009))}tube(pts,.007,seam)}
 }
 const arch=t=>Math.sin(PI*t);
 for(let s of [1,-1]){
 strip(s,-1.48,1.50,t=>.015,t=>.26+.13*arch(t)+.08*Math.sin(3*PI*t),chalk);
 strip(s,-1.46,-.46,t=>.29+.17*t,t=>.64+.10*t,dark,.026);
 strip(s,-1.38,-.61,t=>.41+.23*t,t=>.47+.23*t,volt,.042);
 strip(s,-.93,.57,t=>.20+.50*Math.abs(Math.sin(PI*t*.9)),t=>.29+.50*Math.abs(Math.sin(PI*t*.9)),dark,.034);
 strip(s,-.61,.82,t=>.28+.12*Math.sin(PI*t),t=>.36+.12*Math.sin(PI*t),volt,.042);
 strip(s,-.36,.79,t=>.71-.32*t,t=>.92-.28*t,chalk,.030);
 strip(s,.72,1.55,t=>.22,t=>.43+.48*t,chalk,.031);
 // Midsole accent and segmented technical engravings.
 let pp=[];for(let i=0;i<=30;i++){let x=-1.44+.92*i/30,[w]=section(x);pp.push(V(x,.145+.025*Math.sin(i/30*PI),s*(w+.064)))}tube(pp,.024,dark);
 let vv=[];for(let i=0;i<=25;i++){let x=-1.32+.48*i/25,[w]=section(x);vv.push(V(x,.145+.016*Math.sin(i/25*PI),s*(w+.075)))}tube(vv,.018,volt);
 for(let i=0;i<6;i++){let x=.35+i*.17,[w]=section(x);let p=V(x,.112,s*(w+.065)),q=V(x+.105,.187,s*(section(x+.105)[0]+.065));tube([p,p.clone().lerp(q,.5),q],.008,dark)}
 }
 // Raised padded tongue and functional-looking crossing laces.
 surface(30,20,(u,v)=>{let x=-.43+1.27*u,a=PI*.31+PI*.38*v;return upper(x,a,.054+.035*Math.sin(u*PI))},chalk);
 for(let i=0;i<6;i++){
 let x=-.29+i*.175;
 for(let s of [1,-1]){let p=upper(x,s===1?PI*.26:PI*.74,.055);let eye=add(new T.TorusGeometry(.040,.010,9,18),dark);eye.position.copy(p);eye.rotation.x=PI/2;eye.rotation.y=s*.16;if(i%2===1){let q=upper(x,s===1?PI*.24:PI*.76,.068);let loop=add(new T.BoxGeometry(.065,.025,.115),volt);loop.position.copy(q);loop.rotation.z=-.20}}
 let points=[];for(let j=0;j<=16;j++){let t=j/16,a=PI*(.26+.48*t),xx=x+(i%2?.10:-.085)*(t-.5);points.push(upper(xx,a,.080+.045*Math.sin(PI*t)))}tube(points,.028,lace);
 if(i<5){let pts=[];for(let j=0;j<=14;j++){let t=j/14,a=PI*(.74-.48*t);pts.push(upper(x+.175*t,a,.081+.041*Math.sin(PI*t)))}tube(pts,.024,lace)}
 }
 // Heel and tongue pull loops, padded inner heel, separate toe bumper.
 for(let [x,y] of [[-1.44,.91],[-.28,1.13]]){
 let pts=[];for(let i=0;i<=18;i++){let a=PI*i/18;pts.push(V(x-.11*Math.sin(a),y+.23*Math.sin(a),.09*Math.cos(a)))}tube(pts,.035,dark);tube(pts.map(p=>p.clone().add(V(-.016,.014,0))),.013,volt);
 }
 for(let s of [1,-1]){
 let pts=[];for(let i=0;i<=20;i++){let x=1.23+.36*i/20;pts.push(upper(x,s===1?.17:PI-.17,.046))}tube(pts,.042,rubber);
 }
 // Sole arch stripe from all angles.
 let badge=add(new T.SphereGeometry(.07,20,12),volt);badge.position.set(1.45,.39,0);badge.scale.set(1,.22,.76);
 group.position.y=-.49;
 return {group,anchors:[V(-.06,.81,.43),V(-.92,.15,.55),V(.62,.43,.54)]};
}
