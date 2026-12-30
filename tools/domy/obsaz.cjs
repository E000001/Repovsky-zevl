const T=require('path').join(__dirname,'../../tests/');
(async()=>{const {p,konec}=await require(T+'_stranka.cjs')({w:300,h:200,cekej:3500});
const r=await p.evaluate(()=>{const D=sim.data,K=2,W=D.W*K,H=D.H*K,hi=new Uint8Array(W*H),T=new THREE.Vector3(),M=new THREE.Matrix4(),N=new THREE.Matrix4(),auta=new Set([...sim.auta,...sim.stoji]);
sim.scene.updateMatrixWorld(true);
const troj=(a,i,j,k)=>{const x0=a[i],y0=a[i+1],z0=a[i+2],ux=a[j]-x0,uy=a[j+1]-y0,uz=a[j+2]-z0,vx=a[k]-x0,vy=a[k+1]-y0,vz=a[k+2]-z0,n=Math.max(1,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(vx,vy,vz),Math.hypot(ux-vx,uy-vy,uz-vz))*3));if(n>400)return;
for(let e=0;e<=n;e++)for(let f=0;f<=n-e;f++){const s=e/n,t=f/n,x=x0+ux*s+vx*t,z=z0+uz*s+vz*t,X=Math.floor((x+D.W/2)*K),Z=Math.floor((z+D.H/2)*K);if(X<0||Z<0||X>=W||Z>=H)continue;const g=y0+uy*s+vy*t-sim.vyska(x,z),q=Z*W+X;if(g>.4&&g*20>hi[q])hi[q]=Math.min(255,g*20)}};
sim.scene.traverse(o=>{const P=o.isMesh&&o.geometry.attributes.position,mt=[o.material].flat()[0];if(!P||P.count<3||auta.has(o)||mt.transparent)return;for(let q=o;q;q=q.parent)if(q===sim.pan||(q.visible===false&&!q.name))return;if(o.isInstancedMesh&&(mt.alphaTest||o.count>3000))return;
const I=o.geometry.index?.array,n=I?I.length:P.count,a=new Float32Array(P.count*3);if(n>4.5e6)return;for(let k=0,c=o.isInstancedMesh?o.count:1;k<c;k++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(k,N);M.multiply(N)}for(let i=0;i<P.count;i++){T.fromBufferAttribute(P,i).applyMatrix4(M);a[i*3]=T.x;a[i*3+1]=T.y;a[i*3+2]=T.z}for(let i=0;i<n;i+=3)I?troj(a,I[i]*3,I[i+1]*3,I[i+2]*3):troj(a,i*3,i*3+3,i*3+6)}});
let s='';for(let i=0;i<hi.length;i+=30000)s+=String.fromCharCode(...hi.subarray(i,i+30000));
return JSON.stringify({b:btoa(s),W,H,ploty:D.ploty.map(q=>[q[2],q[4],q[5],q[7]]),kere:D.kere.map(q=>q.slice(0,3)),stromy:D.stromy.map(q=>q.slice(0,3)),stoji:sim.stoji.map(q=>[q.position.x,q.position.z]),domy:D.domy.map(d=>d[4])})});
require('fs').writeFileSync('obsaz.json',r);await konec()})()
