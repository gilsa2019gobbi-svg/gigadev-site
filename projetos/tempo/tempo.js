// ----- INICIO - GIGA WEATHER -----
(() => {
  const $ = selector => document.querySelector(selector);
  const input = $('#city-input'), form = $('#city-form'), unit = $('#unit');
  const favButton = $('#favorite-btn'), msg = $('#message');
  const FAVORITES = 'giga-weather-favorites-v1', UNIT = 'giga-weather-unit-v1';
  let city = null, favorites = [], serial = 0;
  try {
    const value = JSON.parse(localStorage.getItem(FAVORITES) || '[]');
    if (Array.isArray(value)) favorites = value.filter(c => Number.isFinite(c.latitude) && Number.isFinite(c.longitude)).slice(0,8);
    unit.value = localStorage.getItem(UNIT) === 'fahrenheit' ? 'fahrenheit' : 'celsius';
  } catch {}
  const format = (value,suffix='') => Number.isFinite(value) ? Math.round(value) + suffix : '--';
  const description = (code, day=true) => {
    if (code===0) return [day?'☀️':'🌙','Céu limpo'];
    if (code<=2) return ['🌤️','Parcialmente nublado'];
    if (code===3) return ['☁️','Nublado'];
    if ([45,48].includes(code)) return ['🌫️','Neblina'];
    if ([51,53,55,56,57].includes(code)) return ['🌦️','Garoa'];
    if ([61,63,65,66,67,80,81,82].includes(code)) return ['🌧️','Chuva'];
    if ([71,73,75,77,85,86].includes(code)) return ['🌨️','Neve'];
    if ([95,96,99].includes(code)) return ['⛈️','Tempestade'];
    return ['🌥️','Condições variáveis'];
  };
  const notify=(text,err=false)=>{msg.textContent=text;msg.classList.toggle('error',err)};
  // ----- INICIO - CÉU ILUSTRATIVO BASEADO NO CLIMA -----
  const sky = $('#sky-scene'), skyCaption = $('#sky-caption');
  function skyCondition(code) {
    if ([95,96,99].includes(code)) return 'storm';
    if ([45,48].includes(code)) return 'fog';
    if ([71,73,75,77,85,86].includes(code)) return 'snow';
    if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return 'rain';
    if (code === 3) return 'overcast';
    if (code === 1 || code === 2) return 'partly';
    return 'clear';
  }
  function setSky(now) {
    if (!sky) return;
    const code = Number(now.weather_code);
    const condition = skyCondition(code);
    sky.dataset.period = now.is_day === 1 ? 'day' : 'night';
    sky.dataset.weather = condition;
    const cover = Number(now.cloud_cover);
    const coverage = Number.isFinite(cover) ? cover : ({clear:7, partly:35, overcast:90, rain:95, storm:100, fog:85, snow:90}[condition] || 20);
    const clouds = Math.max(.06,Math.min(.9,.10 + coverage / 125));
    sky.style.setProperty('--sky-cloud-opacity',clouds.toFixed(2));
    const measuredAt = typeof now.time === 'string' ? now.time.slice(11,16) : '';
    loadSkyPhoto(sky.dataset.period, condition);
    skyCaption.textContent = 'Fotografia ilustrativa do céu (Unsplash), escolhida conforme as condições estimadas' +
      (measuredAt ? ' às ' + measuredAt + ' (horário local da cidade)' : '') +
      '. Não é uma imagem ao vivo desta cidade.';
  }
  // ----- FIM - CÉU ILUSTRATIVO BASEADO NO CLIMA -----
  // ----- INICIO - FOTOS REAIS DE CÉU (UNSPLASH) -----
  // Fotos de banco de imagens, NÃO fotografias ao vivo da cidade.
  // Fonte: https://unsplash.com/license
  // Apenas um cenário é carregado por vez; URLs externas otimizadas.
  const skyPhotoIds = Object.freeze({
    'day-clear': 'photo-1593012370132-c4390ff79e92',
    'day-partly': 'photo-1594809766683-0bae7390b256',
    'day-overcast': 'photo-1593657527943-f588fe08ef88',
    'day-rain': 'photo-1649843787933-a4e0d5313391',
    'day-storm': 'photo-1771250851107-716ec77b7bc4',
    'day-fog': 'photo-1670450953151-1ceef5b21ada',
    'day-snow': 'photo-1542609715982-16f4e1e2cfc0',
    'night-clear': 'photo-1520034475321-cbe63696469a',
    'night-partly': 'photo-1536096736400-07fc9cc777df',
    'night-overcast': 'photo-1744581047819-5e9ffb731b4c',
    'night-rain': 'photo-1598548037323-811a06d2b987',
    'night-storm': 'photo-1719084462729-4e536849b644',
    'night-fog': 'photo-1729614499321-d620f966ce7b',
    'night-snow': 'photo-1772993946546-6e14239595c8'
  });
  const photoLayers = [document.createElement('img'), document.createElement('img')];
  photoLayers.forEach(layer => {
    layer.className = 'sky-photo';
    layer.alt = '';
    layer.decoding = 'async';
    layer.setAttribute('aria-hidden', 'true');
    sky?.prepend(layer);
  });
  let photoRequestId = 0;
  let visibleLayerIndex = -1;
  let activePhotoKey = '';
  let pendingPhotoKey = '';
  function loadSkyPhoto(period, condition) {
    if (!sky) return;
    const key = period + '-' + condition;
    const id = skyPhotoIds[key];
    if (!id) return;
    // Se houve troca de condição enquanto outra foto carregava, cancelar a antiga.
    if (key === activePhotoKey) {
      if (pendingPhotoKey && pendingPhotoKey !== key) {
        ++photoRequestId;
        pendingPhotoKey = '';
      }
      return;
    }
    if (key === pendingPhotoKey) return;
    const requestId = ++photoRequestId;
    pendingPhotoKey = key;
    // Dimensionamento responsivo e CDN; evita baixar os 14 cenários.
    const width = window.matchMedia('(max-width: 600px)').matches ? 960 : 1440;
    const photoUrl = 'https://images.unsplash.com/' + id +
      '?auto=format&fit=crop&w=' + width + '&q=76';
    const preload = new Image();
    preload.decoding = 'async';
    preload.onload = () => {
      if (requestId !== photoRequestId) return;
      const next = visibleLayerIndex === 0 ? 1 : 0;
      const target = photoLayers[next];
      const previous = visibleLayerIndex >= 0 ? photoLayers[visibleLayerIndex] : null;
      target.src = photoUrl;
      target.classList.add('sky-photo-visible');
      sky.classList.add('has-sky-photo');
      if (previous) previous.classList.remove('sky-photo-visible');
      visibleLayerIndex = next;
      activePhotoKey = key;
      pendingPhotoKey = '';
    };
    preload.onerror = () => {
      if (requestId !== photoRequestId) return;
      pendingPhotoKey = '';
      activePhotoKey = '';
      photoLayers.forEach(layer => layer.classList.remove('sky-photo-visible'));
      sky.classList.remove('has-sky-photo');
      visibleLayerIndex = -1;
      if (skyCaption) skyCaption.textContent =
        'Céu ilustrativo conforme o clima estimado. A fotografia não carregou nesta conexão.';
      // Fallback automático: mantém o céu construído com CSS.
    };
    preload.src = photoUrl;
  }
  // ----- FIM - FOTOS REAIS DE CÉU (UNSPLASH) -----
  const label=c=>[c.name,c.admin1,c.country].filter(Boolean).join(', ');
  async function json(url) { const r=await fetch(url,{headers:{Accept:'application/json'}});if(!r.ok)throw Error('Serviço indisponível ('+r.status+')');return r.json(); }
  async function findCity(name){
    const params = new URLSearchParams({name,count:'10',language:'pt',format:'json'});
    const data = await json('https://geocoding-api.open-meteo.com/v1/search?'+params);
    if(!data.results?.length) throw Error('Cidade não encontrada. Informe o município e o estado.');
    const exact = data.results.find(c=>c.country_code==='BR' && c.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'));
    return exact || data.results.find(c=>c.country_code==='BR') || data.results[0];
  }
  function renderFavorites(){
    const host=$('#favorites');host.replaceChildren();
    if (!favorites.length){const p=document.createElement('span');p.className='smallprint';p.textContent='Nenhuma cidade salva ainda.';host.append(p);}
    for(const c of favorites){const b=document.createElement('button');b.type='button';b.textContent='⌖ '+c.name+(c.admin1?', '+c.admin1:'');b.onclick=()=>load(c);host.append(b);}
    favButton.textContent=city && favorites.some(c=>c.latitude===city.latitude&&c.longitude===city.longitude)?'★ Favorita':'☆ Favoritar';
  }
  async function load(c){
    const changedCity = !city || city.latitude !== c.latitude || city.longitude !== c.longitude;
    const req=++serial;city=c;input.value=c.name;renderFavorites();
    if (changedCity && sky) {
      sky.dataset.weather = 'idle';
      sky.dataset.period = 'idle';
      skyCaption.textContent = 'Consultando as condições da cidade para atualizar o céu ilustrativo...';
    }
    notify('Consultando '+label(c)+'...');
    try {
      const params=new URLSearchParams({latitude:String(c.latitude),longitude:String(c.longitude),current:'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day,cloud_cover',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',timezone:'auto',forecast_days:'5',temperature_unit:unit.value});
      const data=await json('https://api.open-meteo.com/v1/forecast?'+params);
      if(req!==serial)return;
      if(!data.current||!data.daily?.time?.length)throw Error('Previsão não disponível');
      const now=data.current, daily=data.daily, [symbol,desc]=description(now.weather_code,now.is_day===1);
      setSky(now);
      const place=$('#location');place.textContent=c.name;
      const small=document.createElement('small');small.textContent=[c.admin1,c.country].filter(Boolean).join(' · ');place.append(small);
      $('#temperature').textContent=format(now.temperature_2m,'°');
      $('#current-icon').textContent=symbol;$('#condition').textContent=desc;
      $('#feels').textContent=format(now.apparent_temperature,'°');
      $('#humidity').textContent=format(now.relative_humidity_2m,'%');
      $('#wind').textContent=format(now.wind_speed_10m,' km/h');
      $('#rain').textContent=format(daily.precipitation_probability_max?.[0],'%');
      const host=$('#days');host.replaceChildren();
      daily.time.forEach((date,i)=>{
        const element=document.createElement('article');element.className='day';
        const heading=document.createElement('strong');
        heading.textContent=i===0?'Hoje':new Intl.DateTimeFormat('pt-BR',{weekday:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')).replace('.','');
        const icon=document.createElement('span');icon.className='emo';icon.textContent=description(daily.weather_code?.[i])[0];
        const temps=document.createElement('div');
        const max=document.createElement('strong');max.textContent=format(daily.temperature_2m_max?.[i],'°')+' ';
        const min=document.createElement('span');min.className='low';min.textContent=format(daily.temperature_2m_min?.[i],'°');max.append(min);temps.append(max);
        const rain=document.createElement('div');rain.className='smallprint';rain.textContent='☂ '+format(daily.precipitation_probability_max?.[i],'%');
        element.append(heading,icon,temps,rain);host.append(element);
      });
      notify('Previsão atualizada para '+label(c)+'.');
    }catch(e){if(req!==serial)return;notify('Não foi possível consultar o clima. '+e.message,true);$('#temperature').textContent='--°';$('#condition').textContent='Consulta indisponível';$('#days').replaceChildren();}
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();const name=input.value.trim();if(name.length<2){notify('Informe pelo menos duas letras.',true);return;}
    const req=++serial;notify('Procurando cidade...');
    try{const c=await findCity(name);if(req===serial)load(c);}
    catch(e){if(req===serial)notify(e.message,true);}
  });
  unit.addEventListener('change',()=>{try{localStorage.setItem(UNIT,unit.value)}catch{}if(city)load(city)});
  favButton.addEventListener('click',()=>{
    if(!city){notify('Escolha uma cidade primeiro.',true);return;}
    const i=favorites.findIndex(c=>c.latitude===city.latitude&&c.longitude===city.longitude);
    if(i>=0)favorites.splice(i,1);else favorites.unshift(city);
    favorites=favorites.slice(0,8);try{localStorage.setItem(FAVORITES,JSON.stringify(favorites));}catch{}renderFavorites();
  });
  $('#my-location').addEventListener('click',()=>{
    if(!navigator.geolocation){notify('Seu navegador não permite localização.',true);return;}
    notify('Solicitando permissão para acessar sua localização...');
    navigator.geolocation.getCurrentPosition(async position=>{
      const req=++serial;
      const lat=position.coords.latitude,lon=position.coords.longitude;
      if(req===serial)load({name:'Minha localização',latitude:lat,longitude:lon,admin1:'Coordenadas aproximadas'});
    },()=>notify('Não foi possível obter localização. Pesquise uma cidade.',true),{enableHighAccuracy:false,timeout:10000,maximumAge:600000});
  });
  // Atualização moderada: não faz requisições enquanto a aba estiver oculta.
  const REFRESH_MS = 15 * 60 * 1000;
  setInterval(() => {
    if (document.visibilityState === 'visible' && city) load(city);
  }, REFRESH_MS);
  renderFavorites();
  const start=++serial;
  findCity('Não-Me-Toque').then(c=>{if(start===serial)load(c)}).catch(()=>{if(start===serial)notify('Pesquise uma cidade para consultar a previsão.',true)});
})();
// ----- FIM - GIGA WEATHER -----