(() => {
  const money = value => new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
  const number = value => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:4}).format(value);
  const shortMoney = value => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(value);
  const nowLocal = () => { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,16); };
  const dateText = value => new Date(value).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const assetCatalog = [
    {ticker:'SBER',name:'ПАО Сбербанк',kind:'Акция',isin:'RU0009029540',last:284.40,sector:'Финансы',color:'#3266d5'},
    {ticker:'LKOH',name:'ПАО НК Лукойл',kind:'Акция',isin:'RU0009024277',last:7185,sector:'Нефть и газ',color:'#58a5e4'},
    {ticker:'SU26238',name:'ОФЗ-ПД 26238',kind:'Облигация',isin:'SU26238RMFS4',last:558,sector:'Государственные облигации',color:'#876ad3'},
    {ticker:'LQDT',name:'БПИФ Ликвидность',kind:'Фонд',isin:'RU000A0JX0J2',last:1.55,sector:'Денежный рынок',color:'#aab5c7'},
    {ticker:'YDEX',name:'МКПАО Яндекс',kind:'Акция',isin:'RU000A107T19',last:4024.83,sector:'Информационные технологии',color:'#70b99b'}
  ];
  const seed = {
    main:{name:'Основной ИИС (RUB)',cash:46190,income:94820,realized:31450,invested:1252240,positions:[
      {ticker:'SBER',quantity:1450,average:242.10,last:284.40},
      {ticker:'LKOH',quantity:45,average:6120,last:7185},
      {ticker:'SU26238',quantity:720,average:512.50,last:558},
      {ticker:'LQDT',quantity:115000,average:1.41,last:1.55},
      {ticker:'YDEX',quantity:30,average:3490,last:4024.83}
    ]},
    broker:{name:'Брокерский счет (RUB)',cash:12850,income:12640,realized:8750,invested:318500,positions:[
      {ticker:'SBER',quantity:220,average:251,last:284.40},
      {ticker:'LKOH',quantity:12,average:6350,last:7185},
      {ticker:'LQDT',quantity:42000,average:1.43,last:1.55}
    ]}
  };
  const starterTransactions = [
    {id:1,portfolio:'main',type:'buy',ticker:'SBER',name:'ПАО Сбербанк',quantity:50,price:284.40,commission:4.27,total:14224.27,date:'2026-12-11T16:45'},
    {id:2,portfolio:'main',type:'income',ticker:'SBER',name:'ПАО Сбербанк',quantity:0,price:0,commission:0,total:23100,date:'2026-12-04T11:05',note:'Дивиденды'},
    {id:3,portfolio:'main',type:'buy',ticker:'LKOH',name:'ПАО НК Лукойл',quantity:5,price:7185,commission:10.78,total:35935.78,date:'2026-11-27T13:20'},
    {id:4,portfolio:'main',type:'deposit',ticker:'—',name:'Пополнение счета',quantity:0,price:0,commission:0,total:50000,date:'2026-11-18T10:12'},
    {id:5,portfolio:'main',type:'sell',ticker:'YDEX',name:'МКПАО Яндекс',quantity:10,price:4024.83,commission:6.04,total:40242.26,date:'2026-11-12T14:32'},
    {id:6,portfolio:'main',type:'income',ticker:'SU26238',name:'ОФЗ-ПД 26238',quantity:0,price:0,commission:0,total:1240,date:'2026-10-20T09:00',note:'Купон'},
    {id:7,portfolio:'main',type:'buy',ticker:'LQDT',name:'БПИФ Ликвидность',quantity:15000,price:1.52,commission:4.56,total:22804.56,date:'2026-10-06T12:18'},
    {id:8,portfolio:'main',type:'deposit',ticker:'—',name:'Пополнение счета',quantity:0,price:0,commission:0,total:30000,date:'2026-09-15T15:48'},
    {id:9,portfolio:'broker',type:'buy',ticker:'SBER',name:'ПАО Сбербанк',quantity:20,price:278.50,commission:2.79,total:5572.79,date:'2026-12-10T12:05'},
    {id:10,portfolio:'broker',type:'income',ticker:'LKOH',name:'ПАО НК Лукойл',quantity:0,price:0,commission:0,total:6200,date:'2026-11-22T10:15',note:'Дивиденды'}
  ];
  let state = loadState();
  let activePortfolio = 'main';
  let currentOperation = 'buy';
  let toastTimer;
  const $ = id => document.getElementById(id);
  const operationNames = {buy:'Покупка',sell:'Продажа',income:'Дивиденды / Купон',deposit:'Пополнение',withdraw:'Вывод средств'};
  function loadState(){
    try { const saved=JSON.parse(localStorage.getItem('investmonitor-demo-state')); if(saved?.portfolios && saved?.transactions) return saved; } catch(e) { /* local storage may be disabled */ }
    return {portfolios:structuredClone(seed),transactions:structuredClone(starterTransactions),nextId:11};
  }
  function persist(){ try{localStorage.setItem('investmonitor-demo-state',JSON.stringify(state));}catch(e){showToast('Не удалось сохранить данные в браузере.');} }
  function getPortfolio(id=activePortfolio){return state.portfolios[id];}
  function meta(ticker){return assetCatalog.find(a=>a.ticker===ticker)||{ticker,name:ticker,kind:'Инструмент',isin:'—',last:0,sector:'—',color:'#aab5c7'};}
  function portfolioTotals(portfolio=getPortfolio()){
    const market=portfolio.positions.reduce((sum,p)=>sum+p.quantity*p.last,0);
    const cost=portfolio.positions.reduce((sum,p)=>sum+p.quantity*p.average,0);
    const pnl=market-cost;
    const total=market+portfolio.cash;
    return {market,cost,pnl,total,cash:portfolio.cash,weight:total?portfolio.cash/total*100:0};
  }
  function showToast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
  function drawChart(targetId){
    const svg=$(targetId); if(!svg)return;
    const p=getPortfolio();const total=portfolioTotals(p).total;const factor=total/1482650;
    const market=[290,360,560,520,790,720,980,1050,1340,1260,1540,1820].map(v=>v*factor);
    const invested=[180,230,300,370,420,500,570,630,680,720,770,820].map(v=>v*factor);
    const max=Math.max(...market)*1.08;const x=i=>48+i*53.3;const y=v=>190-v/max*163;
    const path=values=>values.map((v,i)=>`${i?'L':'M'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
    const area=`${path(market)} L ${x(11)} 190 L ${x(0)} 190 Z`;
    let grid='';for(let i=0;i<4;i++){const gy=27+i*54;grid+=`<line x1="42" y1="${gy}" x2="635" y2="${gy}" stroke="#edf0f4" stroke-dasharray="3 5"/><text x="34" y="${gy+3}" font-size="9" text-anchor="end" fill="#9da7b4">${shortMoney(max*(1-i/3)/1000)}k</text>`;}
    svg.innerHTML=`<defs><linearGradient id="marketFill-${targetId}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#5f88e0" stop-opacity=".22"/><stop offset="100%" stop-color="#5f88e0" stop-opacity=".015"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#marketFill-${targetId})"/><path d="${path(invested)}" fill="none" stroke="#b8c2d0" stroke-width="2" stroke-dasharray="5 5"/><path d="${path(market)}" fill="none" stroke="#4775d8" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x(11)}" cy="${y(market[11])}" r="4" fill="#4775d8" stroke="#fff" stroke-width="2"/>`;
  }
  function renderAllocation(donutId,legendId){
    const p=getPortfolio();const total=portfolioTotals(p).total||1;const classes={};
    p.positions.forEach(pos=>{const a=meta(pos.ticker);classes[a.kind]=(classes[a.kind]||0)+pos.quantity*pos.last;});
    const parts=Object.entries(classes).map(([name,value])=>({name,value,percent:value/total*100,color:name==='Акция'?'#3266d5':name==='Облигация'?'#58a5e4':name==='Фонд'?'#876ad3':'#aab5c7'}));
    if(p.cash>0)parts.push({name:'Денежные средства',value:p.cash,percent:p.cash/total*100,color:'#d5dce6'});
    let start=0;const stops=parts.map(part=>{const from=start;start+=part.percent;return `${part.color} ${from.toFixed(2)}% ${start.toFixed(2)}%`;}).join(', ');
    $(donutId).style.background=`conic-gradient(${stops})`;
    $(legendId).innerHTML=parts.map(part=>`<div><i style="background:${part.color}"></i><span>${part.name}</span><b>${part.percent.toLocaleString('ru-RU',{maximumFractionDigits:1})}%</b></div>`).join('');
    const count=$(donutId).querySelector('.donut-center strong');if(count)count.textContent=donutId==='analyticsDonut'?'100%':p.positions.length;
  }
  function renderPositions(){
    const p=getPortfolio(),tot=portfolioTotals(p);$('positionsBody').innerHTML=p.positions.map(pos=>{
      const a=meta(pos.ticker),value=pos.quantity*pos.last,pnl=value-pos.quantity*pos.average,share=tot.total?value/tot.total*100:0;
      return `<tr><td><div class="instrument-cell"><strong>${a.ticker}</strong><span>${a.name}</span></div></td><td><span class="class-pill">${a.kind}</span></td><td class="right">${number(pos.quantity)} шт.</td><td class="right">${money(pos.average)}</td><td class="right">${money(pos.last)}</td><td class="right"><strong>${money(value)}</strong></td><td class="right pnl-cell">${pnl>=0?'+':''}${money(pnl)} (${(pos.quantity*pos.average?100*pnl/(pos.quantity*pos.average):0).toFixed(2).replace('.',',')}%)</td><td class="right">${share.toFixed(1).replace('.',',')}%</td></tr>`;
    }).join('');
    $('positionsCount').textContent=`${p.positions.length} ${plural(p.positions.length,'позиция','позиции','позиций')}`;
  }
  function plural(n,a,b,c){const v=n%100;if(v>=11&&v<=19)return c;switch(n%10){case 1:return a;case 2:case 3:case 4:return b;default:return c;}}
  function renderMetrics(){
    const p=getPortfolio(),t=portfolioTotals(p);const growth=t.total-p.invested;
    $('portfolioValue').textContent=money(t.total);$('portfolioGrowth').textContent=`+${money(growth)} (+${(growth/Math.max(1,t.total-growth)*100).toFixed(2).replace('.',',')}%)`;
    $('cashValue').textContent=money(p.cash);$('cashShare').textContent=`Доля кэша: ${t.weight.toFixed(2).replace('.',',')}%`;
    $('incomeValue').textContent=money(p.income);$('yieldValue').textContent=`Див. доходность: ${(p.income/Math.max(1,t.total)*100).toFixed(2).replace('.',',')}% год.`;
    $('dailyChange').textContent=`+${money(14280*(t.total/1482650))}`;$('dailyPercent').textContent='+0,97% к закрытию вчера';
    $('unrealizedValue').textContent=money(t.pnl);$('realizedValue').textContent=money(p.realized);$('analyticsIncome').textContent=money(p.income);$('totalReturn').textContent=`${(growth/Math.max(1,t.total-growth)*100).toFixed(2).replace('.',',')}%`;
    $('incomePageTotal').textContent=money(p.income);
    $('incomePaymentsCount').textContent=state.transactions.filter(x=>x.portfolio===activePortfolio&&x.type==='income').length;
    $('assetCount').textContent=p.positions.length;
  }
  function renderJournal(){
    const type=$('filterType').value,search=$('transactionSearch').value.trim().toLowerCase(),period=$('filterPeriod').value,portfolioFilter=$('filterPortfolio').value;
    const since=period==='all'?0:Date.now()-Number(period)*86400000;
    const rows=state.transactions.filter(tx=>(portfolioFilter==='all'||tx.portfolio===portfolioFilter)&&(type==='all'||tx.type===type)&&new Date(tx.date).getTime()>=since&&(!search||`${tx.ticker} ${tx.name} ${tx.note||''}`.toLowerCase().includes(search))).sort((a,b)=>new Date(b.date)-new Date(a.date));
    $('journalBody').innerHTML=rows.map(tx=>{
      const quantity=tx.quantity?`${number(tx.quantity)} шт.`:'—';const price=tx.price?money(tx.price):'—';const commission=tx.commission?money(tx.commission):'—';
      return `<tr><td>${dateText(tx.date)}</td><td><span class="operation-badge ${tx.type}">${operationNames[tx.type]}</span></td><td><div class="instrument-cell"><strong>${tx.ticker==='—'?(tx.note||tx.name):tx.ticker}</strong><span>${tx.name}</span></div></td><td class="right">${quantity}</td><td class="right">${price}</td><td class="right">${commission}</td><td class="right"><strong>${tx.type==='sell'||tx.type==='income'||tx.type==='deposit'?'+':''}${money(tx.total)}</strong></td><td>${state.portfolios[tx.portfolio]?.name||tx.portfolio}</td></tr>`;
    }).join('');
    $('journalEmpty').classList.toggle('hidden',rows.length!==0);$('journalCount').textContent=`Показано ${rows.length} ${plural(rows.length,'операция','операции','операций')}`;$('journalSubtitle').textContent=portfolioFilter==='all'?'Все зарегистрированные транзакции':state.portfolios[portfolioFilter].name;
  }
  function renderIncome(){const rows=state.transactions.filter(tx=>tx.portfolio===activePortfolio&&tx.type==='income').sort((a,b)=>new Date(b.date)-new Date(a.date));$('incomeBody').innerHTML=rows.map(tx=>`<tr><td>${dateText(tx.date)}</td><td><span class="operation-badge income">${tx.note||'Дивиденды / Купон'}</span></td><td>${tx.ticker} · ${tx.name}</td><td class="right positive"><strong>+${money(tx.total)}</strong></td><td>${state.portfolios[tx.portfolio].name}</td></tr>`).join('');}
  function renderAssets(){const p=getPortfolio();$('assetsBody').innerHTML=p.positions.map(pos=>{const a=meta(pos.ticker);return `<tr><td><strong>${a.ticker}</strong></td><td>${a.name}</td><td>${a.kind}</td><td>${a.isin}</td><td class="right">${money(pos.last)}</td><td>RUB</td></tr>`;}).join('');}
  function renderAll(){renderMetrics();renderPositions();renderAllocation('allocationDonut','allocationLegend');renderAllocation('analyticsDonut','analyticsLegend');drawChart('portfolioChart');drawChart('analyticsChart');renderJournal();renderIncome();renderAssets();}
  function switchPage(page){document.querySelectorAll('.page-section').forEach(el=>el.classList.toggle('active',el.id===`page-${page}`));document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.page===page));const titles={overview:'Аналитическая панель портфеля',journal:'Журнал торговых операций и выплат',analytics:'Аналитика доходности портфеля',income:'Дивиденды и купоны',assets:'Справочник финансовых инструментов',reports:'Отчеты и экспорт'};$('pageTitle').textContent=titles[page]||titles.overview;document.getElementById('sidebar').classList.remove('mobile-open');if(page==='journal')renderJournal();}
  function openModal(type='buy'){$('operationModal').classList.remove('hidden');$('modalPortfolio').value=activePortfolio;setOperation(type);$('dateInput').value=nowLocal();$('cashDateInput').value=nowLocal();$('formError').classList.add('hidden');$('instrumentInput').value='SBER — ПАО Сбербанк (RU0009029540)';$('quantityInput').value=50;$('priceInput').value=284.40;$('commissionInput').value=4.27;$('amountInput').value=10000;updateCalculation();}
  function closeModal(){$('operationModal').classList.add('hidden');}
  function setOperation(type){currentOperation=type;document.querySelectorAll('.operation-tab').forEach(tab=>tab.classList.toggle('active',tab.dataset.operation===type));const cash=['deposit','withdraw'].includes(type),income=type==='income';$('instrumentGroup').classList.toggle('hidden',cash);$('quantityPriceGroup').classList.toggle('hidden',cash);$('commissionDateGroup').classList.toggle('hidden',cash);$('amountDateGroup').classList.toggle('hidden',!cash);$('quantityInput').required=!cash&&!income;$('priceInput').required=!cash&&!income;$('instrumentInput').required=!cash;$('amountInput').required=cash;$('quantityLabel').textContent=income?'Количество (необязательно), шт.':'Количество бумаг, шт.';$('priceLabel').textContent=income?'Цена / сумма на единицу, ₽':'Цена за единицу, ₽';$('calculationLabel').textContent=type==='buy'?'Итоговая сумма списания со счета:':type==='sell'?'Итоговая сумма зачисления на счет:':type==='income'?'Сумма поступления на счет:':type==='deposit'?'Сумма пополнения счета:':'Сумма вывода со счета:';$('amountLabel').textContent=type==='deposit'?'Сумма пополнения, ₽':'Сумма вывода, ₽';$('modalTitle').textContent=type==='buy'?'Регистрация покупки':type==='sell'?'Регистрация продажи':type==='income'?'Регистрация выплаты':type==='deposit'?'Пополнение инвестиционного счета':'Вывод денежных средств';$('saveOperation').innerHTML=(type==='buy'?'Сохранить покупку':type==='sell'?'Сохранить продажу':type==='income'?'Сохранить выплату':type==='deposit'?'Пополнить счет':'Вывести средства')+' <span>→</span>';updateCalculation();}
  function parseTicker(value){const match=value.trim().match(/^([A-Z0-9]+)/i);return match?match[1].toUpperCase():'';}
  function updateCalculation(){let total=0;if(currentOperation==='buy')total=Number($('quantityInput').value||0)*Number($('priceInput').value||0)+Number($('commissionInput').value||0);else if(currentOperation==='sell')total=Number($('quantityInput').value||0)*Number($('priceInput').value||0)-Number($('commissionInput').value||0);else if(currentOperation==='income')total=Number($('quantityInput').value||0)*Number($('priceInput').value||0);else total=Number($('amountInput').value||0);$('calculationValue').textContent=money(Math.max(0,total));}
  function setError(message){$('formError').textContent=message;$('formError').classList.remove('hidden');}
  function saveOperation(event){event.preventDefault();$('formError').classList.add('hidden');const portfolioId=$('modalPortfolio').value,p=state.portfolios[portfolioId],type=currentOperation;let tx={id:state.nextId++,portfolio:portfolioId,type,date:['deposit','withdraw'].includes(type)?$('cashDateInput').value:$('dateInput').value,commission:0,quantity:0,price:0,ticker:'—',name:''};
    if(type==='buy'||type==='sell'||type==='income'){
      tx.ticker=parseTicker($('instrumentInput').value);const a=assetCatalog.find(x=>x.ticker===tx.ticker);if(!a)return setError('Выбери инструмент из справочника, например SBER или LKOH.');tx.name=a.name;tx.quantity=Number($('quantityInput').value||0);tx.price=Number($('priceInput').value||0);tx.commission=Number($('commissionInput').value||0);
      if(type!=='income'&&(!Number.isFinite(tx.quantity)||tx.quantity<=0||!Number.isFinite(tx.price)||tx.price<=0))return setError('Количество и цена должны быть больше нуля.');
      if(type==='income') {const amount=tx.quantity*tx.price;if(amount<=0)return setError('Укажи сумму выплаты.');tx.total=amount;p.cash+=amount;p.income+=amount;tx.note='Дивиденды / Купон';}
      if(type==='buy') {tx.total=tx.quantity*tx.price+tx.commission;if(p.cash<tx.total)return setError(`Недостаточно средств. Свободный остаток: ${money(p.cash)}.`);p.cash-=tx.total;let pos=p.positions.find(x=>x.ticker===tx.ticker);if(!pos){pos={ticker:tx.ticker,quantity:0,average:0,last:a.last};p.positions.push(pos);}pos.average=(pos.quantity*pos.average+tx.total)/(pos.quantity+tx.quantity);pos.quantity+=tx.quantity;}
      if(type==='sell') {const pos=p.positions.find(x=>x.ticker===tx.ticker);if(!pos||pos.quantity<tx.quantity)return setError('Недостаточно бумаг для продажи. Проверь количество в открытой позиции.');tx.total=tx.quantity*tx.price-tx.commission;if(tx.total<0)return setError('Комиссия не может превышать сумму продажи.');p.cash+=tx.total;p.realized+=tx.total-tx.quantity*pos.average;pos.quantity-=tx.quantity;if(pos.quantity<0.0000001)p.positions=p.positions.filter(x=>x.ticker!==tx.ticker);}
    } else {const amount=Number($('amountInput').value);if(!Number.isFinite(amount)||amount<=0)return setError('Сумма должна быть больше нуля.');tx.total=amount;tx.name=type==='deposit'?'Пополнение счета':'Вывод средств';tx.note=tx.name;if(type==='deposit'){p.cash+=amount;p.invested+=amount;}else{if(p.cash<amount)return setError(`Недостаточно средств. Свободный остаток: ${money(p.cash)}.`);p.cash-=amount;p.invested-=amount;}}
    if(!tx.date)return setError('Укажи дату и время операции.');state.transactions.unshift(tx);persist();activePortfolio=portfolioId;$('portfolioSelect').value=portfolioId;$('filterPortfolio').value=portfolioId;closeModal();renderAll();switchPage('journal');showToast('Операция сохранена. Показатели портфеля обновлены.');
  }
  function exportCsv(filename,headers,rows){const csv=[headers,...rows].map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(';')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);showToast('Файл CSV подготовлен к скачиванию.');}
  function exportTransactions(){const rows=state.transactions.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(tx=>[dateText(tx.date),state.portfolios[tx.portfolio].name,operationNames[tx.type],tx.ticker,tx.name,tx.quantity,tx.price,tx.commission,tx.total]);exportCsv('investmonitor-transactions.csv',['Дата','Портфель','Операция','Тикер','Инструмент','Количество','Цена','Комиссия','Сумма'],rows);}
  function exportPositions(){const rows=Object.values(state.portfolios).flatMap(p=>p.positions.map(pos=>{const a=meta(pos.ticker);return[p.name,pos.ticker,a.name,a.kind,pos.quantity,pos.average,pos.last,pos.quantity*pos.last,pos.quantity*(pos.last-pos.average)];}));exportCsv('investmonitor-positions.csv',['Портфель','Тикер','Инструмент','Класс','Количество','Средняя цена','Рыночная цена','Оценка','P&L'],rows);}
  function syncDemo(){const el=$('syncStatus');el.innerHTML='<span class="status-dot"></span><span>MOEX API: Обновлено (демо)</span>';const time=new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});$('updatedAt').textContent=`Обновлено в ${time}`;showToast('Демонстрационные котировки обновлены. Реальный запрос к MOEX не выполнялся.');}
  document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>switchPage(btn.dataset.page)));
  document.querySelectorAll('[data-page-link]').forEach(btn=>btn.addEventListener('click',()=>switchPage(btn.dataset.pageLink)));
  $('portfolioSelect').addEventListener('change',e=>{activePortfolio=e.target.value;$('filterPortfolio').value=activePortfolio;renderAll();});
  $('topAddButton').addEventListener('click',()=>openModal());$('journalAddButton').addEventListener('click',()=>openModal());$('incomeAddButton').addEventListener('click',()=>openModal('income'));
  $('closeModal').addEventListener('click',closeModal);$('cancelModal').addEventListener('click',closeModal);$('operationModal').addEventListener('click',e=>{if(e.target===$('operationModal'))closeModal();});
  document.querySelectorAll('.operation-tab').forEach(tab=>tab.addEventListener('click',()=>setOperation(tab.dataset.operation)));
  ['quantityInput','priceInput','commissionInput','amountInput'].forEach(id=>$(id).addEventListener('input',updateCalculation));$('operationForm').addEventListener('submit',saveOperation);
  ['filterPortfolio','filterType','filterPeriod'].forEach(id=>$(id).addEventListener('change',renderJournal));$('transactionSearch').addEventListener('input',renderJournal);
  $('exportJournal').addEventListener('click',exportTransactions);$('exportAll').addEventListener('click',exportTransactions);$('exportPositions').addEventListener('click',exportPositions);$('syncStatus').addEventListener('click',syncDemo);$('mobileMenu').addEventListener('click',()=>$('sidebar').classList.toggle('mobile-open'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  $('dateInput').value=nowLocal();$('cashDateInput').value=nowLocal();$('filterPortfolio').value='main';renderAll();
})();
