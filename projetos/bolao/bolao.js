// ----- INICIO - GIGA BOLAO: PROTOTIPO LOCAL -----
(() => {
 const $=s=>document.querySelector(s),KEY='giga-bolao-demo-v1';
 const starter=()=>({players:[{id:'p1',name:'Visitante'}],currentPlayer:'p1',matches:[
 {id:'g1',home:'Internacional',away:'Grêmio',result:null,guesses:{}},
 {id:'g2',home:'Flamengo',away:'Palmeiras',result:null,guesses:{}},
 {id:'g3',home:'Corinthians',away:'Santos',result:null,guesses:{}}
 ]});
 let data=starter();
 try{const stored=JSON.parse(localStorage.getItem(KEY)||'null');if(stored&&Array.isArray(stored.players)&&stored.players.length&&Array.isArray(stored.matches))data=stored;}catch{}
 if(!data.players.some(p=>p.id===data.currentPlayer))data.currentPlayer=data.players[0].id;
 const alertMessage=(s,error=false)=>{const e=$('#pool-message');e.textContent=s;e.classList.toggle('error',error)};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{alertMessage('Não foi possível salvar no navegador.',true)}};
 const el=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 const outcome=(a,b)=>Math.sign(a-b);
 const score=(guess,result)=>!guess||!result?{pts:0,exact:0}:guess.home===result.home&&guess.away===result.away?{pts:3,exact:1}:{pts:outcome(guess.home,guess.away)===outcome(result.home,result.away)?1:0,exact:0};
 const valid=i=>/^\d{1,2}$/.test(i.value.trim())&&Number(i.value)<=20?Number(i.value):null;
 const numberInput=(value,label)=>{const e=el('input');e.type='number';e.min='0';e.max='20';e.step='1';e.inputMode='numeric';e.setAttribute('aria-label',label);e.value=Number.isInteger(value)?value:'';return e};
 function renderPlayers(){const host=$('#player-select');host.replaceChildren();data.players.forEach(p=>{const opt=el('option','',p.name);opt.value=p.id;host.append(opt)});host.value=data.currentPlayer;}
 function renderRanking(){const sorted=data.players.map(p=>{let points=0,exact=0;for(const m of data.matches){const s=score(m.guesses?.[p.id],m.result);points+=s.pts;exact+=s.exact}return {...p,points,exact}}).sort((a,b)=>b.points-a.points||b.exact-a.exact||a.name.localeCompare(b.name,'pt-BR'));
 const host=$('#ranking');host.replaceChildren();sorted.forEach((p,i)=>{const row=el('tr');[i+1,p.name,p.exact,p.points].forEach(x=>row.append(el('td','',String(x))));host.append(row)});}
 function renderMatches(){const host=$('#matches');host.replaceChildren();$('#match-count').textContent=data.matches.length+' partidas';
 data.matches.forEach((m,index)=>{if(!m.guesses)m.guesses={};
 const g=m.guesses[data.currentPlayer],card=el('article','match-card');
 const top=el('div','match-title');top.append(el('span','', 'JOGO '+String(index+1).padStart(2,'0')),el('span','',m.result?'✓ Resultado registrado':'⏳ Aguardando resultado'));
 const teams=el('div','match-teams'),scores=el('div','score-pair');
 const a=numberInput(g?.home,'Gols de '+m.home),b=numberInput(g?.away,'Gols de '+m.away);
 scores.append(a,el('span','','×'),b);
 teams.append(el('strong','',m.home),scores,el('strong','',m.away));
 const actions=el('div','match-actions'),status=el('span','info-inline',g?'✓ Palpite salvo':'Sem palpite');
 const saveGuess=el('button','btn small','Salvar palpite');saveGuess.type='button';
 saveGuess.onclick=()=>{const x=valid(a),y=valid(b);if(x===null||y===null){alertMessage('Informe gols inteiros de 0 a 20.',true);return}m.guesses[data.currentPlayer]={home:x,away:y};save();renderRanking();status.textContent='✓ Palpite salvo';alertMessage('Palpite salvo para '+data.players.find(p=>p.id===data.currentPlayer)?.name+'.');};
 actions.append(status,saveGuess);
 const details=el('details'),summary=el('summary','','Definir resultado final (manual)'),edit=el('div','edit-result');
 const ra=numberInput(m.result?.home,'Resultado de '+m.home),rb=numberInput(m.result?.away,'Resultado de '+m.away);
 const saveResult=el('button','btn small secondary','Salvar resultado');saveResult.type='button';
 saveResult.onclick=()=>{const x=valid(ra),y=valid(rb);if(x===null||y===null){alertMessage('Informe resultado entre 0 e 20.',true);return}m.result={home:x,away:y};save();renderMatches();renderRanking();alertMessage('Resultado registrado; classificação atualizada.');};
 edit.append(ra,rb,saveResult);details.append(summary,edit,el('p','info-inline','Resultados informados manualmente; não são placares oficiais.'));
 card.append(top,teams,actions);
 if(m.result)card.append(el('p','info-inline','Resultado: '+m.home+' '+m.result.home+' × '+m.result.away+' '+m.away));
 card.append(details);host.append(card);
 });}
 function renderAll(){renderPlayers();renderMatches();renderRanking();}
 $('#player-select').onchange=e=>{data.currentPlayer=e.target.value;save();renderMatches();alertMessage('Participante alterado.')};
 $('#player-form').onsubmit=e=>{e.preventDefault();const input=$('#player-name'),name=input.value.trim().replace(/\s+/g,' ');
 if(name.length<2){alertMessage('Informe pelo menos duas letras.',true);return}
 if(data.players.some(p=>p.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){alertMessage('Participante já cadastrado.',true);return}
 if(data.players.length>=30){alertMessage('Limite de 30 participantes.',true);return}
 const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 data.players.push({id,name});data.currentPlayer=id;input.value='';save();renderAll();alertMessage('Participante adicionado: '+name);
 };
 $('#match-form').onsubmit=e=>{e.preventDefault();const home=$('#home-name').value.trim(),away=$('#away-name').value.trim();
 if(home.length<2||away.length<2||home.toLowerCase()===away.toLowerCase()){alertMessage('Informe dois times diferentes.',true);return}
 if(data.matches.length>=20){alertMessage('Limite de 20 jogos.',true);return}
 data.matches.push({id:'g'+Date.now().toString(36),home,away,result:null,guesses:{}});e.target.reset();save();renderMatches();renderRanking();alertMessage('Jogo adicionado.');
 };
 $('#reset-demo').onclick=()=>{if(!window.confirm('Apagar os participantes, palpites e resultados deste navegador?'))return;data=starter();save();renderAll();alertMessage('Demonstração reiniciada.')};
 renderAll();
})();
// ----- FIM - GIGA BOLAO -----