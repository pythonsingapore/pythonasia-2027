// Each tier is ordinary page content. The cups select a scroll on narrow
// screens and point to the corresponding column on larger screens.
(()=>{
  const shelf=document.querySelector('#packages');
  const cups=[...document.querySelectorAll('.impressions .plate')];
  const tiers=[...shelf.querySelectorAll('article')];
  const narrow=matchMedia('(max-width: 800px)');
  const email='contact@pugs.org.sg';
  let current=0;
  function select(i){
    current=i;
    cups.forEach((cup,j)=>{
      cup.setAttribute('aria-pressed',String(i===j));
      tiers[j].inert=narrow.matches&&i!==j;
      tiers[j].classList.toggle('selected',i===j);
    });
    shelf.classList.add("interactive");
  }
  narrow.addEventListener('change',()=>select(current));
  cups.forEach((cup,i)=>{
    const link=tiers[i].querySelector('a'),name=cup.dataset.tier;
    const subject='Python Asia 2027 — '+name+' sponsorship';
    const body='Hello Python Asia team,\n\nWe are interested in the '+name+' sponsorship package for Python Asia 2027. Could you confirm availability, benefits and next steps?\n\nOrganisation: \nContact name: ';
    link.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    cup.addEventListener('click',e=>{
      const reduced=document.documentElement.matches('.halted,:not(.pinned)');
      const change=current!==i;
      select(i);
      const top=shelf.getBoundingClientRect().top+scrollY;
      const start=2*document.querySelector('.opening').offsetHeight;
      const collapse=!change&&scrollY>start+100;
      const target=collapse?start:top+shelf.offsetHeight-innerHeight;
      window.scrollTo({top:target,behavior:reduced?'instant':'smooth'});
      if(!collapse&&!reduced&&(change||scrollY<=start+30)){
        const paper=tiers[i];
        const timing={duration:470,easing:'cubic-bezier(.15,.65,.25,1)'};
        paper.animate([{clipPath:'inset(calc(100% - 14px) -12px -20px)'},{clipPath:'inset(0 -12px -20px)'}],timing);
        const roller=paper.querySelector('.roller');
        roller.animate([{transform:'translateY('+(paper.offsetHeight-14)+'px)'},{transform:'translateY(0)'}],timing);
      }
      if(!collapse&&e.detail===0)tiers[i].focus({preventScroll:true});
    });
  });
  select(0);
})();
