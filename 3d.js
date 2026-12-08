import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const mount=document.getElementById('scene'), fallback=document.getElementById('threeFallback');
let scene,camera,renderer,controls,bodyGroup,organMeshes=[],shellVisible=true,gender='male',selected='heart';
const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
const mat=(color,opacity=1,transparent=false)=>new THREE.MeshPhysicalMaterial({color,roughness:.48,metalness:.04,transparent,opacity,side:THREE.DoubleSide,depthWrite:!transparent});
function init(){
 try{
 scene=new THREE.Scene();scene.background=new THREE.Color(0x0b1b2a);
 camera=new THREE.PerspectiveCamera(38,mount.clientWidth/mount.clientHeight,.1,100);camera.position.set(3.2,1.2,5.7);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(mount.clientWidth,mount.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;mount.appendChild(renderer.domElement);
 controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(0,0,0);controls.minDistance=3.1;controls.maxDistance=9;controls.maxPolarAngle=Math.PI*.88;
 scene.add(new THREE.HemisphereLight(0xaedfff,0x17263b,2.1));
 const key=new THREE.DirectionalLight(0xffffff,3.0);key.position.set(3,5,5);scene.add(key);
 const rim=new THREE.PointLight(0x42d9c1,28,8);rim.position.set(-3,1,2);scene.add(rim);
 const floor=new THREE.GridHelper(10,22,0x285166,0x18364a);floor.position.y=-1.55;floor.material.transparent=true;floor.material.opacity=.24;scene.add(floor);
 buildModel();renderer.domElement.addEventListener('pointerdown',onPick);window.addEventListener('resize',resize);
 document.getElementById('resetView').onclick=()=>{camera.position.set(3.2,1.2,5.7);controls.target.set(0,0,0);controls.update()};
 document.getElementById('toggleBody').onclick=()=>{shellVisible=!shellVisible;bodyGroup.children.filter(x=>x.userData.shell).forEach(x=>x.visible=shellVisible);document.getElementById('toggleBody').textContent=shellVisible?'◉ Tana qobig‘i':'◎ Tana qobig‘i'};
 document.querySelectorAll('.gender').forEach(b=>b.onclick=()=>{gender=b.dataset.gender;document.querySelectorAll('.gender').forEach(x=>x.classList.toggle('active',x===b));buildModel();renderList();selectOrgan(selected)});
 renderList();selectOrgan('heart');animate();
 }catch(e){console.error(e);fallback.classList.remove('hidden')}
}
function addMesh(parent,geometry,material,pos,scale,userData={}){
 const m=new THREE.Mesh(geometry,material);m.position.set(...pos);m.scale.set(...scale);m.userData=userData;parent.add(m);return m;
}
function buildModel(){
 if(bodyGroup)scene.remove(bodyGroup);bodyGroup=new THREE.Group();scene.add(bodyGroup);organMeshes=[];
 const shellMat=mat(0x6ccdc6,.13,true), edgeMat=mat(0x73d9ce,.58,true);
 // Stylized translucent external body silhouette
 addMesh(bodyGroup,new THREE.SphereGeometry(1,32,24),shellMat,[0,1.33,0],[.25,.3,.2],{shell:true});
 addMesh(bodyGroup,new THREE.CylinderGeometry(.11,.13,.18,24),shellMat,[0,1.02,0],[1,1,1],{shell:true});
 addMesh(bodyGroup,new THREE.SphereGeometry(1,32,28),shellMat,[0,.25,0],[.52,.72,.24],{shell:true});
 addMesh(bodyGroup,new THREE.SphereGeometry(1,24,20),shellMat,[0,-.55,0],[.42,.32,.22],{shell:true});
 // limbs
 for(const s of [-1,1]){
  addMesh(bodyGroup,new THREE.CapsuleGeometry(.085,.62,5,12),shellMat,[s*.64,.18,0],[1,1,1],{shell:true}).rotation.z=-s*.12;
  addMesh(bodyGroup,new THREE.CapsuleGeometry(.105,.78,5,12),shellMat,[s*.19,-1.05,0],[1,1,1],{shell:true});
 }
 // faint outer contour wire
 const contour=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(1,16,12)),new THREE.LineBasicMaterial({color:0x59cfc6,transparent:true,opacity:.23}));
 contour.position.set(0,.25,0);contour.scale.set(.525,.725,.245);contour.userData.shell=true;bodyGroup.add(contour);
 // organs as colored anatomical educational forms
 ORGANS.filter(o=>!o.gender||o.gender===gender).forEach(o=>{
  let mesh;
  if(o.id==='lungs'){
   const group=new THREE.Group();group.position.set(...o.position);bodyGroup.add(group);
   [-1,1].forEach(s=>{const l=addMesh(group,new THREE.SphereGeometry(1,28,22),mat(o.color),[s*.19,0,0],[.18,.29,.13],{organId:o.id});l.rotation.z=-s*.12;organMeshes.push(l)});
   mesh=group;
  }else if(o.id==='intestine'){
   const group=new THREE.Group();group.position.set(...o.position);bodyGroup.add(group);
   for(let i=0;i<4;i++){const curve=new THREE.Mesh(new THREE.TorusGeometry(.13+i*.012,.035,10,40),mat(o.color));curve.rotation.x=Math.PI/2;curve.position.y=(i-1.5)*.075;curve.scale.set(1.15,.85,1);curve.userData={organId:o.id};group.add(curve);organMeshes.push(curve)}mesh=group;
  }else{
   const geo=o.id==='heart'?new THREE.SphereGeometry(1,28,24):new THREE.SphereGeometry(1,28,22);
   mesh=addMesh(bodyGroup,geo,mat(o.color),o.position,o.scale,{organId:o.id});
   if(o.id==='heart')mesh.rotation.z=-.25;
   if(o.id==='liver')mesh.rotation.z=.1;
   organMeshes.push(mesh);
  }
 });
}
function renderList(){
 const q=document.getElementById('search').value.toLocaleLowerCase('uz');
 const visible=ORGANS.filter(o=>(!o.gender||o.gender===gender)&&(`${o.name} ${o.latin}`).toLocaleLowerCase('uz').includes(q));
 document.getElementById('organList').innerHTML=visible.map(o=>`<button class="organ-option ${o.id===selected?'active':''}" data-id="${o.id}"><span>${o.icon}</span>${o.name}</button>`).join('');
 document.querySelectorAll('.organ-option').forEach(b=>b.onclick=()=>selectOrgan(b.dataset.id));
}
function selectOrgan(id){
 const o=ORGANS.find(x=>x.id===id&&(!x.gender||x.gender===gender));if(!o)return;
 selected=id;renderList();
 document.getElementById('detailTitle').textContent=o.name;document.getElementById('detailLatin').textContent=o.latin;
 document.getElementById('detailSymbol').textContent=o.icon;document.getElementById('detailFunction').textContent=o.function;
 document.getElementById('detailStructure').textContent=o.structure;document.getElementById('detailFact').textContent=o.fact;
 organMeshes.forEach(m=>{const on=m.userData.organId===id;if(m.material.emissive){m.material.emissive.setHex(on?0x254c40:0x000000);m.material.emissiveIntensity=on?.8:0;}m.scale.multiplyScalar(1);});
 const target=organMeshes.find(m=>m.userData.organId===id);if(target){controls.target.copy(target.getWorldPosition(new THREE.Vector3()));}
 document.getElementById('viewMode').textContent=o.name.toLocaleUpperCase('uz')+' SELECTED';
 document.getElementById('detailTitle').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function onPick(event){
 const r=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-r.left)/r.width)*2-1;pointer.y=-((event.clientY-r.top)/r.height)*2+1;
 raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(organMeshes,true);
 if(hits.length){const id=hits[0].object.userData.organId;if(id)selectOrgan(id)}
}
function resize(){if(!renderer)return;const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}
document.getElementById('search').addEventListener('input',renderList);
document.getElementById('themeBtn').addEventListener('click',()=>{document.body.classList.toggle('light');document.getElementById('themeBtn').textContent=document.body.classList.contains('light')?'☾':'☼';});
init();
