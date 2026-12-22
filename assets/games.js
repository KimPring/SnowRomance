(() => {
  'use strict';
  const base='https://snowromance-reports.prettyhyacinth32.chatgpt.site';
  const list=document.querySelector('.games'), status=document.getElementById('loading'), issue=document.getElementById('offline');
  const saved=new Map(Array.from(list.querySelectorAll('article[data-match]'),a=>[a.dataset.match,a]));
  const template=document.getElementById('live-card');
  let working=false, revision='';
  function card(game) {
    const {id,teams,score,review,video}=game;
    if(!/^20\d{10}$/.test(id)||typeof id!=='string'||teams?.length!==2||score?.length!==2||
       !Array.isArray(teams)||!Array.isArray(score)||!teams.every(t=>typeof t==='string')||!score.every(Number.isInteger))throw Error('Invalid summary');
    const entry=template.content.firstElementChild.cloneNode(true);
    entry.dataset.match=id;
    entry.querySelector('.day').textContent=id.slice(0,4)+'.'+id.slice(4,6)+'.'+id.slice(6,8);
    entry.querySelector('.when').textContent=id.slice(8,10)+':'+id.slice(10);
    entry.querySelectorAll('.team').forEach((node,i)=>node.textContent=teams[i]);
    entry.querySelectorAll('.score b').forEach((node,i)=>{
      node.textContent=score[i];
      node.style.color=score[i]>score[1-i]?'var(--green)':'var(--ink)';
    });
    const scenes=entry.querySelector('[data-part="review"]');
    if(!review)scenes.remove();
    else if(!video){
      scenes.querySelector('[lang="ko"]').textContent='주요 장면';
      scenes.querySelector('[lang="ja"]').textContent='見どころ';
    }
    entry.querySelectorAll('a').forEach(a=>a.href=base+'/reports/'+id+'.html'+(a.dataset.part?'#'+a.dataset.part:''));
    return entry;
  }
  async function refresh(){
    if(working||document.hidden)return;
    working=true;
    try{
      const response=await fetch(base+'/api/games',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error('Unavailable');
      const {games}=await response.json();
      if(!Array.isArray(games))throw Error('No archive');
      const now=JSON.stringify(games);
      if(now!==revision){
        const records=new Map(saved);
        for(const g of games)records.set(g.id,card(g));
        const ordered=Array.from(records).sort((x,y)=>y[0].localeCompare(x[0]));
        if(games.length||revision)list.replaceChildren(...ordered.map(e=>e[1]));
        revision=now;
      }
      issue.hidden=true;
    }catch{issue.hidden=false}
    finally{working=false;status.hidden=true}
  }
  document.querySelector('#retry').onclick=refresh;
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  window.addEventListener('focus',refresh);
  setInterval(refresh,30000);
  refresh();
})();
