document.addEventListener('DOMContentLoaded',()=>{
  const preloader=document.querySelector('.preloader');
  window.addEventListener('load',()=>{setTimeout(()=>{preloader?.classList.add('done');document.body.classList.remove('loading')},450)});
  document.body.classList.add('loading');
  setTimeout(()=>{preloader?.classList.add('done');document.body.classList.remove('loading')},2600);

  // Reveal elements as they enter the viewport.
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target)}
  }),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));

  // Mobile navigation.
  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
  menu?.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));
  });
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));

  // Before/after image reveal.
  const compare=document.querySelector('#beforeAfter'),range=document.querySelector('.ba-range'),before=document.querySelector('.ba-before-wrap'),divider=document.querySelector('.ba-divider');
  function setCompare(value){before.style.width=value+'%';divider.style.left=value+'%'}
  range?.addEventListener('input',e=>setCompare(e.target.value));
  setCompare(50);

  // Image accordion.
  document.querySelectorAll('.accordion-item').forEach(item=>item.addEventListener('click',()=>{
    document.querySelectorAll('.accordion-item').forEach(other=>{other.classList.remove('active');other.setAttribute('aria-expanded','false')});
    item.classList.add('active');item.setAttribute('aria-expanded','true');
  }));

  // Pointer parallax and subtle custom cursor glow.
  const glow=document.querySelector('.cursor-glow');
  window.addEventListener('pointermove',e=>{
    if(glow){glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'}
    document.querySelectorAll('[data-parallax]').forEach(el=>{
      const speed=Number(el.dataset.parallax)||.1;
      el.style.transform=`translate3d(${(e.clientX-innerWidth/2)*speed*.12}px,${(e.clientY-innerHeight/2)*speed*.12}px,0)`;
    });
  },{passive:true});
});