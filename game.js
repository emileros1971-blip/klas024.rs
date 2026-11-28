(() => {
const strings = {
  "sr": {
    "game": "Pizza igra",
    "menu": "Meni",
    "navigation": "Navigacija",
    "social": "Društvene mreže",
    "gamePageTitle": "Uhvatite<br><em>svih 31.</em>",
    "gameRules": "Dodirnite svaki kolutić salame samo jednom. Dodir praznog mesta ili već uhvaćenog kolutića je greška. Treća greška završava igru. Nema vremenskog ograničenja.",
    "start": "Počni igru",
    "restart": "Nova igra",
    "found": "Uhvaćeno",
    "mistakes": "Greške",
    "time": "Vreme",
    "best": "Najbolje vreme na ovom uređaju",
    "ready": "Spremni? Pritisnite „Počni igru”.",
    "win": "Bravo! Uhvatili ste svih 31.",
    "lose": "Tri greške. Pokušajte ponovo!",
    "gamePaused": "Igra je pauzirana.",
    "resume": "Nastavi",
    "share": "Podeli rezultat",
    "copied": "Rezultat je kopiran.",
    "shareFail": "Rezultat nije moguće podeliti na ovom uređaju.",
    "slice": "Kolutić",
    "pizzaSurface": "Pica sa 31 kolutićem salame"
  },
  "hu": {
    "game": "Pizzajáték",
    "menu": "Étlap",
    "navigation": "Navigáció",
    "social": "Közösségi média",
    "gamePageTitle": "Kapja el<br><em>mind a 31-et.</em>",
    "gameRules": "Minden szalámikarikát csak egyszer érintsen meg. Az üres rész vagy egy már elkapott karika érintése hibának számít. A harmadik hiba véget vet a játéknak. Nincs időkorlát.",
    "start": "Játék indítása",
    "restart": "Új játék",
    "found": "Elkapva",
    "mistakes": "Hibák",
    "time": "Idő",
    "best": "Legjobb idő ezen az eszközön",
    "ready": "Készen áll? Nyomja meg a „Játék indítása” gombot.",
    "win": "Gratulálunk! Mind a 31-et elkapta.",
    "lose": "Három hiba. Próbálja újra!",
    "gamePaused": "A játék szünetel.",
    "resume": "Folytatás",
    "share": "Eredmény megosztása",
    "copied": "Az eredmény kimásolva.",
    "shareFail": "Ezen az eszközön nem osztható meg az eredmény.",
    "slice": "Szalámikarika",
    "pizzaSurface": "Pizza 31 szalámikarikával"
  },
  "en": {
    "game": "Pizza game",
    "menu": "Menu",
    "navigation": "Navigation",
    "social": "Social media",
    "gamePageTitle": "Catch<br><em>all 31.</em>",
    "gameRules": "Tap each slice of salami once. Tapping an empty spot or a slice you’ve already caught counts as a mistake. Three mistakes end the game. Take your time or try to beat your record.",
    "start": "Start game",
    "restart": "New game",
    "found": "Caught",
    "mistakes": "Mistakes",
    "time": "Time",
    "best": "Best time on this device",
    "ready": "Ready? Select “Start game” to play.",
    "win": "Well done! You caught all 31.",
    "lose": "Three mistakes. Give it another try!",
    "gamePaused": "Game paused.",
    "resume": "Resume",
    "share": "Share result",
    "copied": "Result copied.",
    "shareFail": "Sharing is unavailable on this device.",
    "slice": "Salami slice",
    "pizzaSurface": "Pizza with 31 slices of salami"
  }
};
const requestedLang = new URLSearchParams(location.search).get('lang');
const lang = Object.hasOwn(strings, requestedLang) ? requestedLang : 'sr';
const homePage = lang === 'sr' ? 'index.html' : lang + '.html';
const c = strings[lang];
const $ = id => document.getElementById(id);
document.documentElement.lang = lang === 'sr' ? 'sr-Latn' : lang;
document.title = c.game + ' · Klas 024';
document.querySelector('nav').setAttribute('aria-label', c.navigation);
document.querySelector('.floating-socials').setAttribute('aria-label', c.social);
document.querySelectorAll('[data-copy]').forEach(element => {
  element.textContent = c[element.dataset.copy];
});
$('title').innerHTML = c.gamePageTitle;
$('game-board').setAttribute('aria-label', c.pizzaSurface);
document.querySelector('[data-home]').href = homePage;
document.querySelector('[data-menu]').href = homePage + '#meni';
document.querySelector('.languages a[href="?lang=' + lang + '"]').setAttribute('aria-current','page');
 const board=$('game-board');if(!board)return;
 const start=$('game-start'),resume=$('game-resume'),share=$('game-share');let state='idle',caught=0,mistakes=0,startAt=0,elapsed=0,timer=null,lastResult=null;
 const storageKey='klas024-pepperoni-v1-best';
 const safeRead=()=>{try{const n=Number(localStorage.getItem(storageKey));return n>0&&Number.isFinite(n)?n:null}catch{return null}};
 const format=n=>(n/1000).toFixed(1)+'s';
 let best=safeRead();$('best-time').textContent=best?format(best):'—';
 function elapsedNow(){return elapsed+(state==='running'?performance.now()-startAt:0)}
 function drawStats(){$('caught-count').textContent=caught;$('mistake-count').textContent=mistakes;$('game-time').textContent=format(elapsedNow())}
 function drawPizza(){board.replaceChildren();const phase=Math.random()*Math.PI*2;let index=0;const positions=[[.5,.5]];for(const [count,radius]of [[6,.15],[10,.28],[14,.405]])for(let i=0;i<count;i++){const a=phase+i*2*Math.PI/count+(count===10?.17:0);positions.push([.5+Math.cos(a)*radius,.5+Math.sin(a)*radius])}for(const [x,y]of positions){const b=document.createElement('button');b.type='button';b.className='pepperoni';b.style.left=x*100+'%';b.style.top=y*100+'%';b.setAttribute('aria-label',c.slice+' '+(++index));b.setAttribute('aria-pressed','false');b.disabled=state!=='running';b.addEventListener('click',e=>{e.stopPropagation();if(state!=='running')return;if(b.classList.contains('caught')){miss();return}b.classList.add('caught');b.setAttribute('aria-pressed','true');caught++;drawStats();if(caught===31)finish(true)});board.appendChild(b)}}
 function stopTimer(){clearInterval(timer);timer=null;}
 function setEnabled(on){board.querySelectorAll('button').forEach(b=>b.disabled=!on);board.classList.toggle('inactive',!on)}
 function begin(){stopTimer();state='running';caught=0;mistakes=0;elapsed=0;startAt=performance.now();lastResult=null;share.hidden=true;resume.hidden=true;board.classList.remove('won');drawPizza();setEnabled(true);drawStats();$('game-status').textContent=c.gameRules;start.textContent=c.restart;timer=setInterval(drawStats,100)}
 function miss(){mistakes++;board.classList.remove('miss');void board.offsetWidth;board.classList.add('miss');drawStats();if(mistakes>=3)finish(false)}
 function finish(won){elapsed=elapsedNow();state=won?'won':'lost';stopTimer();setEnabled(false);drawStats();$('game-status').textContent=won?c.win:c.lose;board.classList.toggle('won',won);if(won){if(!best||elapsed<best){best=elapsed;try{localStorage.setItem(storageKey,String(best))}catch{}$('best-time').textContent=format(best)}lastResult='Klas 024 · '+c.win+' '+c.time+': '+format(elapsed)+' · '+c.mistakes+': '+mistakes+'/3';share.hidden=false}}
 board.addEventListener('click',()=>{if(state==='running')miss()});
 start.addEventListener('click',begin);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='running'){elapsed=elapsedNow();state='paused';stopTimer();setEnabled(false);resume.hidden=false;$('game-status').textContent=c.gamePaused;drawStats()}});
 resume.addEventListener('click',()=>{if(state!=='paused')return;state='running';startAt=performance.now();setEnabled(true);resume.hidden=true;$('game-status').textContent=c.gameRules;timer=setInterval(drawStats,100)});
 share.addEventListener('click',async()=>{if(!lastResult)return;const url=location.href.split('#')[0];try{if(navigator.share)await navigator.share({title:'Klas 024 · 31',text:lastResult,url});else if(navigator.clipboard){await navigator.clipboard.writeText(lastResult+'\n'+url);$('game-status').textContent=c.copied}else $('game-status').textContent=c.shareFail}catch(e){if(e.name!=='AbortError')$('game-status').textContent=c.shareFail}});
 drawPizza();drawStats();
})();
