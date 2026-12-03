import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Original, procedural lanyard card. Visual reference: fattahmaulana/3D_CARD.
// No third-party card models, photographs, textures, or source code are used.
export async function mountBadge(host,isPaused){
 const portrait=new Image();portrait.src=new URL('/kamila-photo.png',import.meta.url).href;
 await portrait.decode();
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;host.append(renderer.domElement);
 renderer.domElement.setAttribute('aria-hidden','true');
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,1,.1,30);camera.position.set(0,0,8.8);
 scene.add(new THREE.AmbientLight(0xffffff,2.1));const light=new THREE.DirectionalLight(0xffffff,4);light.position.set(-3,4,5);scene.add(light);const fill=new THREE.DirectionalLight(0xffa6c9,2);fill.position.set(4,-1,3);scene.add(fill);
 const card=new THREE.Group();scene.add(card);
 const canvas=document.createElement('canvas');canvas.width=700;canvas.height=1000;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#fff8fc';ctx.fillRect(0,0,700,1000);ctx.fillStyle='#ca7099';ctx.fillRect(0,0,700,190);
 ctx.fillStyle='#fff8fc';ctx.font='500 27px Arial';ctx.fillText('THE CURIOSITY CLUB',48,74);ctx.font='bold 65px Georgia';ctx.fillText('a little curious.',45,147);
 ctx.fillStyle='#553147';ctx.font='bold 68px Georgia';ctx.fillText('Kamila',48,295);ctx.fillText('Isnaini',48,370);ctx.font='24px Arial';ctx.fillStyle='#9b5c7b';ctx.fillText('CODE  /  DESIGN  /  DISCOVERY',48,430);
 // The owner's GitHub profile photo, framed in pink without altering the portrait.
 ctx.save();ctx.beginPath();ctx.roundRect(85,470,530,395,32);ctx.clip();
 const crop=Math.min(portrait.naturalWidth,portrait.naturalHeight);
 ctx.drawImage(portrait,(portrait.naturalWidth-crop)/2,(portrait.naturalHeight-crop)/2,crop,crop,85,470,530,530);ctx.restore();
 ctx.fillStyle='#a36381';ctx.font='24px Arial';ctx.fillText('TULUNGAGUNG, INDONESIA',48,935);ctx.font='18px Arial';ctx.fillText('Little steps. Big dreams.',48,969);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const body=new THREE.Mesh(new RoundedBoxGeometry(2.45,3.5,.1,4,.13),new THREE.MeshPhysicalMaterial({color:'#d982aa',roughness:.4,metalness:.12,clearcoat:1}));card.add(body);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(2.26,3.23),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));face.position.z=.057;card.add(face);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(2.26,3.23),new THREE.MeshStandardMaterial({color:'#e5a7c3',roughness:.6}));back.position.z=-.057;back.rotation.y=Math.PI;card.add(back);
 const clip=new THREE.Mesh(new RoundedBoxGeometry(.32,.43,.13,3,.05),new THREE.MeshStandardMaterial({color:'#d7c7d0',metalness:.85,roughness:.28}));clip.position.set(0,1.85,0);card.add(clip);
 const slot=new THREE.Mesh(new RoundedBoxGeometry(.21,.11,.15,2,.025),new THREE.MeshStandardMaterial({color:'#70495b',metalness:.4,roughness:.4}));slot.position.set(0,1.91,.01);card.add(slot);
 const segments=40;const vertices=new Float32Array((segments+1)*2*3);const indices=[];for(let i=0;i<segments;i++){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2)}const ropeGeometry=new THREE.BufferGeometry();ropeGeometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));ropeGeometry.setIndex(indices);const rope=new THREE.Mesh(ropeGeometry,new THREE.MeshStandardMaterial({color:'#b85a83',side:THREE.DoubleSide,roughness:.7}));scene.add(rope);
 const position=new THREE.Vector3(0,-.45,0),velocity=new THREE.Vector3(),target=new THREE.Vector3(0,-.45,0),anchor=new THREE.Vector3(0,3.9,0);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),hit=new THREE.Vector3(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);let dragging=false;let activePointer;let dragOffset=new THREE.Vector3();let raf=0,last=0,visible=true;
 const locate=event=>{const r=host.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera)};
 const down=event=>{if(isPaused()||event.button!==0)return;locate(event);if(!raycaster.intersectObjects(card.children).length)return;dragging=true;activePointer=event.pointerId;raycaster.ray.intersectPlane(plane,hit);dragOffset.copy(hit).sub(position);renderer.domElement.setPointerCapture(event.pointerId);host.classList.add('is-dragging');event.preventDefault();wake()};
 const move=event=>{if(!dragging)return;locate(event);if(raycaster.ray.intersectPlane(plane,hit)){target.copy(hit).sub(dragOffset);target.x=THREE.MathUtils.clamp(target.x,-1.4,1.4);target.y=THREE.MathUtils.clamp(target.y,-1.2,.65)}wake()};
 const up=()=>{dragging=false;target.set(0,-.45,0);if(activePointer!==undefined&&renderer.domElement.hasPointerCapture(activePointer))renderer.domElement.releasePointerCapture(activePointer);activePointer=undefined;host.classList.remove('is-dragging');wake()};
 const draw=now=>{raf=0;if(!visible||document.hidden)return;const dt=Math.min(last?(now-last)/1000:1/60,1/30);last=now;const paused=isPaused();if(paused){position.set(0,-.45,0);velocity.set(0,0,0)}else{const force=target.clone().sub(position).multiplyScalar(dragging?100:35).addScaledVector(velocity,dragging?-16:-5);velocity.addScaledVector(force,dt);position.addScaledVector(velocity,dt)}card.position.copy(position);card.rotation.z=paused?-.07:THREE.MathUtils.lerp(card.rotation.z,-position.x*.18-velocity.x*.035-.07,.12);card.rotation.y=paused?.12:THREE.MathUtils.lerp(card.rotation.y,.12+position.x*.2,.08);
 card.updateMatrixWorld();const attach=card.localToWorld(new THREE.Vector3(0,2,0));const bend=anchor.clone().lerp(attach,.5).add(new THREE.Vector3(position.x*.25,-.12,.02));const curve=new THREE.QuadraticBezierCurve3(anchor,bend,attach);for(let i=0;i<=segments;i++){const t=i/segments;const point=curve.getPoint(t),tangent=curve.getTangent(t);const normal=new THREE.Vector3(-tangent.y,tangent.x,0).normalize().multiplyScalar(.065);for(let side=0;side<2;side++){const v=point.clone().addScaledVector(normal,side?1:-1);const index=(i*2+side)*3;vertices[index]=v.x;vertices[index+1]=v.y;vertices[index+2]=v.z}}ropeGeometry.attributes.position.needsUpdate=true;ropeGeometry.computeVertexNormals();renderer.render(scene,camera);host.classList.add('is-ready');if(!paused&&(dragging||velocity.length()>.002||position.distanceTo(target)>.002))raf=requestAnimationFrame(draw);else last=0};
 function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)}
 const resize=new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();wake()});resize.observe(host);
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake()});observer.observe(host);
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();cancelAnimationFrame(raf);host.classList.remove('is-ready')});document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)wake()});document.addEventListener('portfolio-motion',()=>{up();wake()});document.querySelector('#nudge-card').addEventListener('click',()=>{if(!isPaused()){velocity.x+=4;velocity.y+=.5;wake()}});wake();
}
