(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* fotos que ainda não foram colocadas na pasta saem de cena e mostram o fundo ilustrado */
$$('img[data-foto]').forEach(i=>{
  const rm=()=>i.remove();
  i.addEventListener('error',rm);
  if(i.complete&&!i.naturalWidth)rm();
});

/* título do hero: uma palavra por vez */
const h1=$('[data-split]');
if(h1){
  const t=h1.textContent.trim();
  h1.setAttribute('aria-label',t);
  h1.innerHTML=t.split(' ').map((w,i)=>`<span class="w" aria-hidden="true" style="--i:${i}"><span>${w}</span></span>`).join(' ');
}

/* cabeçalho: fundo ao rolar, some ao descer, volta ao subir */
const top=$('#topo'),hero=$('.hero'),fab=$('.fab');
const burger=$('.burger'),menu=$('#menu');
let lastY=scrollY,ticking=false;
const par=$$('[data-par]');
function frame(){
  ticking=false;
  const y=scrollY,vh=innerHeight;
  top.classList.toggle('solid',y>40);
  const open=top.classList.contains('open');
  top.classList.toggle('hide',!open&&y>lastY+4&&y>vh*.4);
  if(y<lastY-4||y<80)top.classList.remove('hide');
  if(Math.abs(y-lastY)>4)lastY=y;
  if(y<vh*1.2&&!reduce)hero.style.setProperty('--sy',Math.min(y,vh*1.2).toFixed(1));
  par.forEach(el=>{
    if(reduce)return;
    const r=el.parentElement.getBoundingClientRect();
    if(r.bottom<0||r.top>vh)return;
    const p=(r.top+r.height/2-vh/2)/vh;
    el.style.setProperty('--py',(p*-70).toFixed(1)+'px');
  });
  if(fab)fab.classList.toggle('show',y>vh*.8&&!open&&!inView($('#reservar'),vh)&&!inView($('#contato'),vh));
}
function inView(el,vh){if(!el)return false;const r=el.getBoundingClientRect();return r.top<vh*.6&&r.bottom>vh*.2}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);
frame();

/* menu no celular */
function setMenu(o){
  top.classList.toggle('open',o);
  burger.setAttribute('aria-expanded',o);
  burger.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');
  document.body.style.overflow=o?'hidden':'';
}
burger.addEventListener('click',()=>setMenu(!top.classList.contains('open')));
$$('a',menu).forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){setMenu(false);burger.focus()}});
matchMedia('(min-width:861px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});

/* fotos entram ao rolar */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
$$('[data-rv]').forEach(el=>io.observe(el));

/* experiências: painel abre ao passar o mouse, focar ou tocar (no desktop) */
const xps=$$('.xp'),wide=matchMedia('(min-width:861px)');
function openXp(x){if(!wide.matches)return;xps.forEach(o=>o.classList.toggle('on',o===x))}
xps.forEach(x=>{
  x.addEventListener('mouseenter',()=>openXp(x));
  x.addEventListener('focus',()=>openXp(x));
  x.addEventListener('click',()=>openXp(x));
});

/* formulário -> WhatsApp */
const f=$('#form'),fmt=v=>v?new Date(v+'T12:00').toLocaleDateString('pt-BR'):'a definir';
const hoje=new Date().toISOString().slice(0,10);
f.entrada.min=hoje;f.saida.min=hoje;
f.entrada.addEventListener('change',()=>{f.saida.min=f.entrada.value||hoje});
f.addEventListener('submit',e=>{
  e.preventDefault();
  const er=$('.err',f);
  if(!f.nome.value.trim()){er.hidden=false;f.nome.focus();return}
  er.hidden=true;
  const t=`Olá, Angelina! Sou ${f.nome.value.trim()} e quero consultar hospedagem na Estância Monte das Oliveiras.\nEntrada: ${fmt(f.entrada.value)}\nSaída: ${fmt(f.saida.value)}\nAdultos: ${f.adultos.value||'-'}\nCrianças: ${f.criancas.value||'nenhuma'}\nPet: ${f.pet.checked?'sim':'não'}`;
  window.open('https://wa.me/5527999580297?text='+encodeURIComponent(t),'_blank','noopener');
});
})();
