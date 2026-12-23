import * as T from './three.module.min.js';
export function softwareRenderer(view){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:true});
 view.append(canvas);let width=0,height=0,ratio=1,meshes=null;
 function setSize(w,h){width=w;height=h;ratio=Math.min(devicePixelRatio,1.25);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
 function prepare(scene){scene.updateMatrixWorld(true);let list=[];scene.traverse(obj=>{
 if(!obj.isMesh)return;const g=obj.geometry,pos=g.attributes.position,normal=g.attributes.normal,ind=g.index,mat=obj.material;
 let color=mat.color.clone();if(mat.map)color.set(0xd8d4c4);const vertices=[],normals=[],nmat=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
 for(let i=0;i<pos.count;i++){vertices.push(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld));normals.push(new T.Vector3().fromBufferAttribute(normal,i).applyMatrix3(nmat).normalize())}
 let faces=[];for(let i=0;i<(ind?ind.count:pos.count);i+=3){const a=ind?ind.getX(i):i,b=ind?ind.getX(i+1):i+1,c=ind?ind.getX(i+2):i+2;faces.push([a,b,c]);}
 list.push({vertices,normals,faces,color:[color.r,color.g,color.b].map(v=>Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055))),knit:!!mat.map});
 });return list;}
 const key=new T.Vector3(3,5,4).normalize(),fill=new T.Vector3(-4,2,-3).normalize(),v=new T.Vector3();
 function render(scene,camera){
 if(!width||!height)return;if(!meshes)meshes=prepare(scene);let tris=[],m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 for(let obj of meshes){let pts=obj.vertices.map(p=>{v.copy(p).applyMatrix4(m);return [(v.x+1)*width*.5,(1-v.y)*height*.5,v.z]});
 let shades=obj.normals.map(n=>.43+Math.max(0,n.dot(key))*.62+Math.max(0,n.dot(fill))*.24);
 for(let f of obj.faces){let [a,b,c]=f,p=pts[a],q=pts[b],r=pts[c];let area=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(Math.abs(area)<.08)continue; // Double-sided surfaces; back faces get appropriate lighting.
 let sh=(shades[a]+shades[b]+shades[c])/3;if(obj.knit)sh*=.96+.08*((a*13)%7/6);
 let rgb=obj.color.map(x=>Math.min(255,Math.round(x*sh)));tris.push({p,q,r,z:(p[2]+q[2]+r[2])/3,c:'rgb('+rgb.join(',')+')'});
 }}
 tris.sort((a,b)=>b.z-a.z);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
 ctx.lineWidth=.43;ctx.lineJoin='round';for(let t of tris){ctx.fillStyle=ctx.strokeStyle=t.c;ctx.beginPath();ctx.moveTo(t.p[0],t.p[1]);ctx.lineTo(t.q[0],t.q[1]);ctx.lineTo(t.r[0],t.r[1]);ctx.closePath();ctx.fill();ctx.stroke();}
 }
 return {domElement:canvas,setSize,render,software:true};
}
