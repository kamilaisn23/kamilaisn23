import './style.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { animate, hover, inView, press } from 'motion';
import Lenis from 'lenis';
import { setupMagnets } from './magnet.js';

gsap.registerPlugin(ScrollTrigger);
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const toggle=document.querySelector('.motion-toggle');
let paused=preference.matches;
let cleanup;
const board=document.querySelector('[data-flap]');
const words=['CURIOSITY','LITTLE IDEAS','CODE & DESIGN','NEW THINGS'];
board.replaceChildren(...Array.from({length:13},()=>{const tile=document.createElement('span');tile.className='flap-tile';tile.setAttribute('aria-hidden','true');return tile}));
const tiles=[...board.children];
function showWord(index,animated){const word=words[index].padEnd(13,' ');tiles.forEach((tile,i)=>{tile.textContent=word[i];tile.classList.toggle('is-flipping',animated);tile.style.animationDelay=`${i*.035}s`})}
showWord(0,false);
let wordIndex=0;
let flapInterval;
let offscreen=false;
const flapObserver=new IntersectionObserver(entries=>{offscreen=!entries[0].isIntersecting});flapObserver.observe(board);
const refreshMotion=()=>{
 cleanup?.();cleanup=null;clearInterval(flapInterval);
 document.documentElement.classList.toggle('is-paused',paused);
 toggle.textContent=paused?'Resume animations':'Pause animations';toggle.setAttribute('aria-pressed',String(paused));
 document.querySelector('.garden-frame img').src=paused?new URL('/bunny-contributions.svg',import.meta.url).href:new URL('/bunny-contributions.gif',import.meta.url).href;
 document.dispatchEvent(new Event('portfolio-motion'));
 if(paused){showWord(0,false);return}
 const cleanups=[];const controls=new Set();
 const play=(el,values,options)=>{const c=animate(el,values,options);controls.add(c);c.then(()=>controls.delete(c));return c};
 const lenis=new Lenis({lerp:.085,anchors:{offset:-45}});const tick=time=>lenis.raf(time*1000);gsap.ticker.add(tick);lenis.on('scroll',ScrollTrigger.update);
 const context=gsap.context(()=>{
 document.querySelectorAll('h1,h2').forEach(heading=>{
  const html=heading.innerHTML;const label=heading.getAttribute('aria-label');heading.setAttribute('aria-label',heading.innerText.replace(/\s+/g,' '));
  const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{const f=document.createDocumentFragment();node.textContent.split(/(\s+)/).filter(Boolean).forEach(word=>{if(/^\s+$/.test(word)){f.append(document.createTextNode(word));return}const mask=document.createElement('span');mask.className='word-mask';mask.setAttribute('aria-hidden','true');const span=document.createElement('span');span.className='reveal-word';span.textContent=word;mask.append(span);f.append(mask)});node.replaceWith(f)});
  gsap.from(heading.querySelectorAll('.reveal-word'),{yPercent:110,opacity:0,duration:.85,stagger:.07,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 92%',once:true}});
  cleanups.push(()=>{heading.innerHTML=html;if(label===null)heading.removeAttribute('aria-label');else heading.setAttribute('aria-label',label)});
 });
 });
 cleanups.push(inView('.curiosity-card,.about-story,.garden-frame,.tool-groups>div',el=>{play(el,{opacity:[0,1],y:[24,0]},{type:'spring',stiffness:150,damping:23,delay:el.matches('.curiosity-card')?[...el.parentElement.children].indexOf(el)%3*.08:0})},{amount:.12}));
 cleanups.push(hover('.curiosity-card,.button,.nav-contact',el=>{play(el,{scale:el.matches('.curiosity-card')?1.018:1.035},{type:'spring',stiffness:280,damping:20});return()=>play(el,{scale:1},{type:'spring',stiffness:340,damping:22})}));
 cleanups.push(press('.curiosity-card,.button',el=>{play(el,{scale:.97},{type:'spring',stiffness:500,damping:25});return()=>play(el,{scale:1},{type:'spring',stiffness:360,damping:19})}));
 cleanups.push(setupMagnets());
 flapInterval=setInterval(()=>{if(document.hidden||offscreen)return;wordIndex=(wordIndex+1)%words.length;showWord(wordIndex,true)},3400);
 ScrollTrigger.refresh();
 cleanup=()=>{context.revert();cleanups.forEach(c=>c());controls.forEach(c=>c.stop());gsap.ticker.remove(tick);lenis.destroy();document.querySelectorAll('.curiosity-card,.button,.nav-contact,.about-story,.garden-frame,.tool-groups>div').forEach(el=>{el.style.removeProperty('transform');el.style.removeProperty('opacity')})};
};
toggle.addEventListener('click',()=>{paused=!paused;refreshMotion()});preference.addEventListener('change',e=>{paused=e.matches;refreshMotion()});refreshMotion();
// The badge and flux are presentation enhancements; the page is complete if WebGL is unavailable.
const fluxHost=document.querySelector('.flux-background');
if(!preference.matches&&!navigator.connection?.saveData){import('./flux.js')}
const loadBadge=()=>import('./badge.js').then(({mountBadge})=>mountBadge(document.querySelector('#badge-scene'),()=>paused)).catch(()=>{});
if('requestIdleCallback' in window)requestIdleCallback(loadBadge,{timeout:1500});else setTimeout(loadBadge,400);
