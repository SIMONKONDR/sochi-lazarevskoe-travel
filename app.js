(() => {
  const cards = document.querySelector('#tour-grid');
  const filters = [...document.querySelectorAll('.filter')];
  const dialog = document.querySelector('#booking-dialog');
  const form = document.querySelector('#booking-form');
  const today = new Date();
  const dateField = document.querySelector('#booking-date');
  const minBookingDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateField.dataset.iso = '';
  const guestField = document.querySelector('#booking-guests');
  for (let guests = 1; guests <= 30; guests++) {
    const option = document.createElement('option');
    option.value = String(guests);
    option.textContent = `${guests} ${guests === 1 ? 'гость' : guests < 5 ? 'гостя' : 'гостей'}`;
    guestField.append(option);
  }
  const checkoutDialog = document.querySelector('#checkout-dialog');
  const cartTrigger = document.querySelector('#cart-trigger');
  const headerCart = document.querySelector('#header-cart');
  const dashboard=document.querySelector('.top-dashboard');
  const dashboardLeft=document.createElement('div');dashboardLeft.className='dashboard-column dashboard-column-left';
  const dashboardRight=document.createElement('div');dashboardRight.className='dashboard-column dashboard-column-right';
  const mapPanel=dashboard.querySelector('.map-panel');
  const weatherPanel=dashboard.querySelector('.weather-panel');
  const newsPanel=dashboard.querySelector('.news-panel');
  const dailyTour=dashboard.querySelector('.daily-tour');
  dashboardLeft.append(mapPanel,newsPanel);
  dashboardRight.append(weatherPanel,dailyTour);
  dashboard.replaceChildren(dashboardLeft,dashboardRight);
  const cartStoreKey = 'ruslana-tours-bookings-v1';
  let bookingCart = [];
  try { bookingCart = JSON.parse(localStorage.getItem(cartStoreKey) || '[]'); if (!Array.isArray(bookingCart)) bookingCart = []; } catch { bookingCart = []; }
  let currentDailyTour = null;
  let bookingGallery = [];
  let bookingGalleryIndex = 0;
  function showBookingGallery(index){
    const image=document.querySelector('#dialog-tour-image');
    if(!bookingGallery.length){image.hidden=true;document.querySelector('#dialog-gallery-count').textContent='';return;}
    bookingGalleryIndex=(index+bookingGallery.length)%bookingGallery.length;
    image.classList.add('is-switching');
    window.setTimeout(()=>{
      const item=bookingGallery[bookingGalleryIndex];
      image.src=item.src;image.alt=item.alt||document.querySelector('#dialog-tour-title').textContent;image.hidden=false;
      requestAnimationFrame(()=>image.classList.remove('is-switching'));
    },120);
    document.querySelector('#dialog-gallery-count').textContent=`${bookingGalleryIndex+1} / ${bookingGallery.length}`;
    document.querySelectorAll('.dialog-gallery-arrow').forEach(button=>button.hidden=bookingGallery.length<2);
  }
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const priceAmount = value => { const match=String(value||'').match(/([\d\s\u00a0]+)\s*₽/); return match?Number(match[1].replace(/\D/g,'')):0; };
  const formatRub = value => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
  const priceIsPerItem = item => /за квадроцикл|за катер|за лодк|за номер|за комнат/i.test(item.note||'');
  function saveCart(){ try { localStorage.setItem(cartStoreKey, JSON.stringify(bookingCart)); } catch {} }
  function renderCart(){
    const totalGuests=bookingCart.reduce((sum,item)=>sum+Number(item.guests||0),0);
    const tourCount=bookingCart.length;
    let knownTotal=0, unknownCount=0;
    for(const item of bookingCart){const unit=Number(item.unitAmount)||priceAmount(item.price);if(unit)knownTotal+=unit*(priceIsPerItem(item)?1:Number(item.guests||1));if(!unit||/^\s*от\b/i.test(item.price||'')||/детск/i.test(item.note||''))unknownCount++;}
    cartTrigger.hidden=false;
    document.querySelector('#header-cart-count').textContent=String(tourCount);
    document.querySelector('#cart-label').textContent=`Корзина · ${tourCount} ${tourCount===1?'тур':tourCount>1&&tourCount<5?'тура':'туров'}`;
    document.querySelector('#cart-count').textContent=String(totalGuests);
    const list=document.querySelector('#checkout-items');
    document.querySelector('#checkout-to-payment').disabled=bookingCart.length===0;
    const totalMarkup=bookingCart.length?`<div class="checkout-total-label">Итоговая стоимость · предварительно</div><strong>${unknownCount?(knownTotal?`от ${formatRub(knownTotal)} + уточнение`:'Уточняется'):formatRub(knownTotal)}</strong>`:'';
    document.querySelector('#checkout-total').innerHTML=totalMarkup;
    document.querySelector('#payment-order-summary').innerHTML=bookingCart.length?`<div class="payment-summary-head"><span>Ваш заказ · ${tourCount} ${tourCount===1?'экскурсия':'экскурсии'}</span><strong>${unknownCount?(knownTotal?`от ${formatRub(knownTotal)} + уточнение`:'Уточняется'):formatRub(knownTotal)}</strong></div><div class="payment-summary-items">${bookingCart.map(item=>{const amount=Number(item.unitAmount)||priceAmount(item.price);const qty=priceIsPerItem(item)?1:Number(item.guests||1);const amountText=amount?`${/^\s*от\b/i.test(item.price||'')?'от ':''}${formatRub(amount*qty)}`:'Стоимость уточняется';return `<div><span>${escapeHtml(item.tour)} · ${escapeHtml(bookingDateText(item.date))}, ${escapeHtml(item.time)} · ${escapeHtml(item.guests)} чел.</span><strong>${amountText}</strong></div>`;}).join('')}</div>`:'';
    if(!bookingCart.length){list.innerHTML='<p class="cart-empty">Корзина пока пустая. Выберите экскурсию в каталоге.</p>';return;}
    list.innerHTML=bookingCart.map((item,index)=>{const amount=Number(item.unitAmount)||priceAmount(item.price);const qty=priceIsPerItem(item)?1:Number(item.guests||1);const amountText=amount?`${/^\s*от\b/i.test(item.price||'')?'от ':''}${formatRub(amount*qty)}`:'Уточнить';return `<article class="checkout-item"><div><strong>${escapeHtml(item.tour)}</strong><span>${escapeHtml(bookingDateText(item.date))} · ${escapeHtml(item.time)} · ${escapeHtml(item.guests)} чел.</span><small>${escapeHtml(item.price)} · ${escapeHtml(item.name)} · ${escapeHtml(item.phone)}</small></div><strong class="checkout-item-total">${amountText}</strong><button type="button" data-cart-remove="${index}" aria-label="Убрать ${escapeHtml(item.tour)} из корзины">Убрать</button></article>`;}).join('');
  }
  let checkoutRecommendationIndex=0;
  function updateCheckoutRecommendation(index){
    const recommendations=window.TOURS.filter(item=>item.media?.some(media=>media.type==='image'));
    if(!recommendations.length)return;
    checkoutRecommendationIndex=(index+recommendations.length)%recommendations.length;
    const tour=recommendations[checkoutRecommendationIndex];
    document.querySelector('#checkout-rec-title').textContent=tour.title;
    document.querySelector('#checkout-rec-detail').textContent=tour.detail;
    const recImage=document.querySelector('#checkout-rec-image');
    const firstImage=tour.media.find(item=>item.type==='image');
    const recArt=document.querySelector('#checkout-rec-art');
    recArt.classList.add('is-switching');
    window.clearTimeout(recArt._switchTimer);
    recArt._switchTimer=window.setTimeout(()=>{
      recImage.hidden=false;
      recImage.src=firstImage.src;
      recImage.alt=firstImage.alt||tour.title;
      recArt.className=`checkout-rec-art art-${tour.art}`;
    },140);
    document.querySelector('#checkout-rec-link').dataset.tour=tour.title;
  }
  function openCheckout(){
    renderCart();
    document.querySelector('#checkout-stage-cart').hidden=false;
    document.querySelector('#checkout-stage-payment').hidden=true;
    const recommendations=window.TOURS.filter(item=>item.media?.some(media=>media.type==='image'));
    const preferred=currentDailyTour||window.TOURS.find(item=>item.category==='sea')||window.TOURS[0];
    const start=Math.max(0,recommendations.findIndex(item=>item.title===preferred?.title));
    updateCheckoutRecommendation(start);
    checkoutDialog.showModal();
  }
  let calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedCalendarDate = null;
  const rainDates = new Set();
  const forecastByDate = new Map();
  const galleryArts = ['sea','yacht','fishing','boat','diving','falls','quad','horses','mountain','abkhazia','sochi','lake','road','stay'];
  const galleryPools = {sea:['sea','yacht','boat','fishing','diving'],land:['falls','quad','horses','mountain'],trips:['sochi','lake','abkhazia','road','falls'],transfer:['road','sochi','mountain'],stay:['stay','mountain','lake']};
  const weatherIcon = (condition='', code=null) => {
    const n=Number(code);
    let type='sun';
    if((n>=71&&n<=77)||n===85||n===86||/snow|снег/i.test(condition)) type='snow';
    else if((n>=51&&n<=67)||(n>=80&&n<=99)||/rain|дожд|ливен|морос|гроз/i.test(condition)) type='rain';
    else if(n===2||/переменн|partly/i.test(condition)) type='partly';
    else if(n===3||n===45||n===48||/cloud|облач|пасмур|туман|fog/i.test(condition)) type='cloud';
    const icons={
      sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1.8v3m0 14.4v3M1.8 12h3m14.4 0h3M4.8 4.8l2.1 2.1m10.2 10.2 2.1 2.1m0-14.4-2.1 2.1M6.9 17.1l-2.1 2.1"/>',
      partly:'<circle cx="8.5" cy="8" r="3"/><path d="M8.5 1.5v1.7M2 8h1.7m9.4-4.6-1.2 1.2M6.1 12.6l-1.2 1.2m13.5-4.2a4.5 4.5 0 0 1 .3 9H8a4.2 4.2 0 1 1 .5-8.4c1.3-1.8 3.5-2.7 5.7-1.9"/>',
      cloud:'<path d="M7 19h10a4 4 0 0 0 .3-8A6 6 0 0 0 6 9.8 4.6 4.6 0 0 0 7 19Z"/>',
      rain:'<path d="M7 15h10a4 4 0 0 0 .3-8A6 6 0 0 0 6 5.8 4.6 4.6 0 0 0 7 15Zm1 3-1 2m6-2-1 2m6-2-1 2"/>',
      snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2m-6 16 3-2 3 2M4 10l3-1V6m10 12v-3l3-1M4 14l3 1v3m10-12v3l3 1"/>'
    };
    return `<svg class="weather-glyph" data-icon="${type}" viewBox="0 0 24 24" aria-hidden="true">${icons[type]}</svg>`;
  };

  const categoryNames = {sea:'Море',land:'Суша',trips:'Поездки',transfer:'Трансфер',stay:'Жильё'};

  function render(category='all') {
    const items = window.TOURS.filter(tour => category === 'all' || tour.category === category);
    cards.innerHTML = items.map((tour,index) => {
      const arts=[...new Set([tour.art,...(galleryPools[tour.category]||galleryArts)])].filter(art=>galleryArts.includes(art));
      const media=tour.media||[];
      const first=media[0];
      const mediaTag=first?.type==='image'?`<img class="tour-media" src="${first.src}" alt="${first.alt||tour.title}" loading="lazy" decoding="async">`:first?.type==='video'?`<video class="tour-media" src="${first.src}" ${first.poster?`poster="${first.poster}"`:''} controls preload="none" playsinline aria-label="Видео: ${tour.title}"></video>`:'';
      return `
      <article class="tour-card">
        <div class="tour-art art-${tour.art}" data-gallery="${arts.join(',')}" data-media="${media.length?encodeURIComponent(JSON.stringify(media)):''}" data-index="0" role="group" aria-label="Галерея: ${tour.title}">
          ${mediaTag}
          <span class="art-sun"></span><span class="art-mountains"></span>
          <span class="art-label">${categoryNames[tour.category]}</span>
          <button class="gallery-arrow gallery-prev" type="button" aria-label="Предыдущее изображение">‹</button><button class="gallery-arrow gallery-next" type="button" aria-label="Следующее изображение">›</button>
          <span class="gallery-counter">1 / ${media.length||arts.length}</span>
        </div>
        <div class="tour-info">
          <div class="tour-meta"><span>${categoryNames[tour.category]}</span><span class="tour-number">${String(index+1).padStart(2,'0')}</span></div>
          <h3>${tour.title}</h3><p>${tour.detail}</p>
          <div class="tour-bottom"><strong class="tour-price">${tour.price}</strong><span class="tour-note">${tour.note}</span></div>
          <button class="tour-open" type="button" data-tour="${tour.title}" data-price="${tour.price}">Забронировать <span aria-hidden="true">↗</span></button>
        </div>
      </article>`;
    }).join('');
    document.querySelectorAll('.filter[data-filter="all"] span').forEach(el => el.textContent = window.TOURS.length);
  }

  const monthLabel = document.querySelector('#calendar-month');
  const calendarDays = document.querySelector('#calendar-days');
  const selectionLabel = document.querySelector('#calendar-selection');
  const selectedForecast = document.querySelector('#selected-forecast');
  const overviewGrid = dashboard;
  const dateKey = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  const dateText = date => new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(date);
  const bookingDateText = iso => {
    if (!iso) return '';
    const [year, month, day] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(year,month-1,day));
  };
  let bookingMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const bookingPicker = document.querySelector('#booking-date-popover');
  const bookingMonthLabel = document.querySelector('#booking-month-label');
  const bookingDays = document.querySelector('#booking-calendar-days');
  function renderBookingPicker() {
    bookingMonthLabel.textContent = new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(bookingMonth);
    const offset = (bookingMonth.getDay()+6)%7;
    const count = Math.ceil((offset+new Date(bookingMonth.getFullYear(),bookingMonth.getMonth()+1,0).getDate())/7)*7;
    bookingDays.innerHTML = Array.from({length:count},(_,i) => {
      const date = new Date(bookingMonth.getFullYear(),bookingMonth.getMonth(),i-offset+1);
      const key = dateKey(date);
      const disabled = key < minBookingDate;
      const classes = ['booking-calendar-day'];
      if(date.getMonth()!==bookingMonth.getMonth()) classes.push('other-month');
      if(key===dateField.dataset.iso) classes.push('selected');
      return `<button type="button" class="${classes.join(' ')}" data-booking-date="${key}" ${disabled?'disabled':''}>${date.getDate()}</button>`;
    }).join('');
  }
  function openBookingPicker() {
    bookingMonth = dateField.dataset.iso ? new Date(`${dateField.dataset.iso}T00:00:00`) : new Date(today.getFullYear(),today.getMonth(),1);
    bookingMonth.setDate(1);
    renderBookingPicker();
    bookingPicker.hidden = false;
  }

  function renderCalendar() {
    monthLabel.textContent = new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(calendarMonth);
    const first = new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),1);
    const offset = (first.getDay()+6)%7;
    // Keep a constant six-week grid so the panel never changes height between months.
    const total = 42;
    calendarDays.innerHTML = Array.from({length:total},(_,index) => {
      const date = new Date(calendarMonth.getFullYear(),calendarMonth.getMonth(),index-offset+1);
      const key = dateKey(date);
      const classes = ['calendar-day'];
      if(date.getMonth()!==calendarMonth.getMonth()) classes.push('other-month');
      if(key===dateKey(today)) classes.push('today');
      if(selectedCalendarDate && key===dateKey(selectedCalendarDate)) classes.push('selected');
      if(rainDates.has(key)) classes.push('rain-day');
      const forecast=forecastByDate.get(key);
      const icon=forecast?`<span class="weather-day-icon" aria-hidden="true">${weatherIcon(forecast.condition,forecast.weatherCode)}</span>`:'';
      const forecastLabel=forecast?`, ${forecast.condition}${forecast.precipitationProbability?`, вероятность осадков ${forecast.precipitationProbability}%`:''}`:'';
      return `<button type="button" class="${classes.join(' ')}" data-date="${key}" aria-label="${dateText(date)}${forecastLabel}" title="${forecast?forecast.condition+(forecast.precipitationProbability?` · осадки ${forecast.precipitationProbability}%`:''):dateText(date)}"><span class="calendar-number">${date.getDate()}</span>${icon}</button>`;
    }).join('');
  }
  document.querySelector('#calendar-prev').addEventListener('click',()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()-1,1);renderCalendar()});
  document.querySelector('#calendar-next').addEventListener('click',()=>{calendarMonth=new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+1,1);renderCalendar()});
  calendarDays.addEventListener('click',event=>{
    const button=event.target.closest('[data-date]'); if(!button)return;
    const [year,month,day]=button.dataset.date.split('-').map(Number);
    selectedCalendarDate=new Date(year,month-1,day);
    selectionLabel.textContent='Выбрана дата: '+dateText(selectedCalendarDate);
    const forecast=forecastByDate.get(button.dataset.date);
    if(forecast){
      selectedForecast.hidden=false;
      selectedForecast.innerHTML=`<span class="selected-weather-icon">${weatherIcon(forecast.condition,forecast.weatherCode)}</span><div><strong>${dateText(selectedCalendarDate)}</strong><span>${forecast.condition}${forecast.precipitationProbability?` · осадки ${forecast.precipitationProbability}%`:''}</span></div><b>${Number.isFinite(forecast.max)?Math.round(forecast.max)+'°':''}${Number.isFinite(forecast.min)?` / ${Math.round(forecast.min)}°`:''}</b>`;
      overviewGrid.classList.add('weather-selected');
    }else{
      selectedForecast.hidden=false;
      selectedForecast.innerHTML=`<span class="selected-weather-icon" aria-hidden="true">☁</span><div><strong>${dateText(selectedCalendarDate)}</strong><span>Подробный прогноз на эту дату пока недоступен</span></div>`;
      overviewGrid.classList.remove('weather-selected');
    }
    renderCalendar();
  });
  renderCalendar();
  document.querySelector('#booking-date-toggle').addEventListener('click',()=>bookingPicker.hidden?openBookingPicker():bookingPicker.hidden=true);
  dateField.addEventListener('click',()=>{if(bookingPicker.hidden)openBookingPicker()});
  document.querySelector('#booking-month-prev').addEventListener('click',()=>{bookingMonth=new Date(bookingMonth.getFullYear(),bookingMonth.getMonth()-1,1);renderBookingPicker()});
  document.querySelector('#booking-month-next').addEventListener('click',()=>{bookingMonth=new Date(bookingMonth.getFullYear(),bookingMonth.getMonth()+1,1);renderBookingPicker()});
  bookingDays.addEventListener('click',event=>{
    const button=event.target.closest('[data-booking-date]');
    if(!button)return;
    dateField.dataset.iso=button.dataset.bookingDate;
    dateField.value=bookingDateText(button.dataset.bookingDate);
    bookingPicker.hidden=true;
  });
  document.addEventListener('click',event=>{if(!event.target.closest('.booking-date-label'))bookingPicker.hidden=true});

  const weatherLabels = {
    0:'Ясно',1:'Преимущественно ясно',2:'Переменная облачность',3:'Пасмурно',
    45:'Туман',48:'Изморозь',51:'Небольшая морось',53:'Морось',55:'Сильная морось',
    56:'Ледяная морось',57:'Сильная ледяная морось',61:'Небольшой дождь',63:'Дождь',65:'Сильный дождь',
    66:'Ледяной дождь',67:'Сильный ледяной дождь',71:'Небольшой снег',73:'Снег',75:'Сильный снег',
    77:'Снежные зёрна',80:'Кратковременный дождь',81:'Ливень',82:'Сильный ливень',
    85:'Снегопад',86:'Сильный снегопад',95:'Гроза',96:'Гроза с градом',99:'Сильная гроза с градом'
  };
  const weatherLabel = code => weatherLabels[code] || 'Переменная погода';

  function applyForecast(forecast) {
    if(!forecast || !Array.isArray(forecast.days)) return;
    rainDates.clear();
    forecastByDate.clear();
    const now=new Date(); now.setHours(0,0,0,0);
    const limit=new Date(now); limit.setDate(limit.getDate()+3);
    const upcoming=forecast.days.filter(day=>{const d=new Date(day.date+'T00:00:00');return d>=now&&d<=limit});
    const rainy=day=>day.rain===true || Number(day.precipitationProbability||0)>=50 || Number(day.precipitationMm||0)>=1 || /rain|дожд|ливен/i.test(day.condition||'');
    forecast.days.forEach(day=>forecastByDate.set(day.date,day));
    upcoming.filter(rainy).forEach(day=>rainDates.add(day.date));
    renderCalendar();
    document.querySelector('#marine-alert').hidden=!upcoming.some(rainy);
    if(forecast.current){
      document.querySelector('#weather-current').textContent=forecast.current.condition||'Прогноз обновлён';
      if(Number.isFinite(forecast.current.temperature)) document.querySelector('#weather-temp').textContent=(forecast.current.temperature>0?'+':'')+forecast.current.temperature+'°';
      const currentCondition=forecast.current.condition||'';
      document.querySelector('.weather-symbol').innerHTML=weatherIcon(currentCondition,forecast.current.weatherCode);
    }
    if(forecast.updatedAt) document.querySelector('#weather-location').textContent='Лазаревское · обновлено '+forecast.updatedAt;
  }
  window.setLazarevskoeForecast=applyForecast;
  if(window.LAZAREVSKOE_FORECAST) applyForecast(window.LAZAREVSKOE_FORECAST);

  async function loadWeather() {
    const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=43.9086&longitude=39.3314&current=temperature_2m,weather_code&daily=weather_code,precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Europe%2FMoscow&forecast_days=7';
    try {
      const response = await fetch(endpoint, {headers:{Accept:'application/json'}});
      if(!response.ok) throw new Error('Forecast request failed');
      const data = await response.json();
      if(!data.current || !data.daily || !Array.isArray(data.daily.time)) throw new Error('Forecast data unavailable');
      const days = data.daily.time.map((date,index) => ({
        date,
        condition:weatherLabel(data.daily.weather_code?.[index]),
        weatherCode:data.daily.weather_code?.[index],
        precipitationProbability:Number(data.daily.precipitation_probability_max?.[index] || 0),
        precipitationMm:Number(data.daily.precipitation_sum?.[index] || 0),
        max:Number(data.daily.temperature_2m_max?.[index]),
        min:Number(data.daily.temperature_2m_min?.[index]),
        rain:Number(data.daily.precipitation_probability_max?.[index] || 0)>=50 || Number(data.daily.precipitation_sum?.[index] || 0)>=1
      }));
      applyForecast({
        current:{temperature:data.current.temperature_2m,condition:weatherLabel(data.current.weather_code),weatherCode:data.current.weather_code},
        days,
        updatedAt:new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'}).format(new Date())
      });
    } catch (error) {
      document.querySelector('#weather-current').textContent='Прогноз временно недоступен';
      document.querySelector('#weather-location').textContent='Проверьте подключение к интернету';
    }
  }
  loadWeather();

  function setDailyTour(){
    const candidates=[window.TOURS.find(t=>/аксиния/i.test(t.title)),...window.TOURS.filter(t=>t.category==='land'&&/джипинг/i.test(t.title))].filter(Boolean);
    if(!candidates.length)return;
    const dayNumber=Math.floor(new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()).getTime()/86400000);
    const tour=candidates[dayNumber%candidates.length];
    currentDailyTour=tour;
    document.querySelector('#daily-tour-title').textContent=tour.title;
    document.querySelector('#daily-tour-detail').textContent=tour.detail;
    document.querySelector('#daily-tour-price').textContent=tour.price;
    const visual=document.querySelector('#daily-tour-visual');
    visual.className=`daily-tour-visual art-${tour.art}`;
    const firstPhoto=tour.media?.find(item=>item.type==='image');
    const dailyPhoto=document.querySelector('#daily-tour-photo');
    dailyPhoto.hidden=!firstPhoto;
    dailyPhoto.src=firstPhoto?.src||'';
    dailyPhoto.alt=firstPhoto?.alt||tour.title;
    visual.querySelector('.daily-tour-label').textContent=tour.category==='sea'?'ВЫХОД В МОРЕ · ВЫБОР КАПИТАНА':'ГОРЫ И ВОДОПАДЫ · ВЫБОР КАПИТАНА';
    visual.querySelector('.daily-tour-watermark').textContent=tour.category==='sea'?'≈':'⌁';
  }
  setDailyTour();
  dailyTour.addEventListener('click', event => {
    if(event.target.closest('button'))return;
    const link=event.target.closest('a');
    if(link&&link!==dailyTour)return;
    event.preventDefault();
    if(!currentDailyTour)return;
    const inCurrentView=[...cards.querySelectorAll('.tour-card h3')].some(title=>title.textContent.trim()===currentDailyTour.title);
    if(!inCurrentView){
      const allFilter=filters.find(button=>button.dataset.filter==='all');
      if(allFilter){allFilter.click();window.setTimeout(()=>[...cards.querySelectorAll('.tour-card')].find(card=>card.querySelector('h3')?.textContent.trim()===currentDailyTour.title)?.querySelector('.tour-open')?.click(),190);return;}
    }
    const card=[...cards.querySelectorAll('.tour-card')].find(item=>item.querySelector('h3')?.textContent.trim()===currentDailyTour.title);
    card?.querySelector('.tour-open')?.click();
  });

  document.querySelector('.footer-tour-list').addEventListener('click',event=>{
    const link=event.target.closest('a[data-tour-targets]');
    if(!link)return;
    event.preventDefault();
    const titles=link.dataset.tourTargets.split('|');
    const allFilter=filters.find(button=>button.dataset.filter==='all');
    allFilter?.click();
    window.setTimeout(()=>{
      const matchingCards=[...cards.querySelectorAll('.tour-card')].filter(card=>titles.includes(card.querySelector('h3')?.textContent.trim()));
      if(!matchingCards.length)return;
      matchingCards.forEach(card=>card.classList.add('route-highlight'));
      matchingCards[0].scrollIntoView({behavior:'smooth',block:'center'});
      window.setTimeout(()=>matchingCards.forEach(card=>card.classList.remove('route-highlight')),1800);
    },190);
  });

  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(filter => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-selected', String(active));
    });
    cards.classList.add('is-changing');
    window.clearTimeout(cards._filterTimer);
    cards._filterTimer=window.setTimeout(()=>{
      render(button.dataset.filter);
      requestAnimationFrame(()=>cards.classList.remove('is-changing'));
    },140);
  }));

  cards.addEventListener('click', event => {
    const arrow=event.target.closest('.gallery-arrow');
    if(arrow){
      const art=arrow.closest('.tour-art');
      if(art.dataset.media){
        const media=JSON.parse(decodeURIComponent(art.dataset.media));
        let index=Number(art.dataset.index||0)+(arrow.classList.contains('gallery-next')?1:-1);
        index=(index+media.length)%media.length;
        art.dataset.index=String(index);
        window.clearTimeout(art._galleryTimer);
        window.clearTimeout(art._galleryCleanup);
        const generation=art._galleryGeneration=(art._galleryGeneration||0)+1;
        const item=media[index];
        const finishSwap=()=>{
          if(generation!==art._galleryGeneration)return;
          const previous=art.querySelector('.tour-media:not(.gallery-in)');
          let next=null;
          if(item.type==='image'){
            next=document.createElement('img');next.src=item.src;next.alt=item.alt||'Фото экскурсии';next.loading='lazy';next.decoding='async';
          }else if(item.type==='video'){
            next=document.createElement('video');next.src=item.src;if(item.poster)next.poster=item.poster;next.controls=true;next.preload='none';next.playsInline=true;next.setAttribute('aria-label','Видео экскурсии');
          }
          if(next){next.className='tour-media gallery-in';art.append(next);}
          if(previous)previous.classList.add('gallery-out');
          art.querySelector('.gallery-counter').textContent=`${index+1} / ${media.length}`;
          requestAnimationFrame(()=>next?.classList.add('gallery-ready'));
          art._galleryCleanup=window.setTimeout(()=>{
            if(generation!==art._galleryGeneration)return;
            previous?.remove();next?.classList.remove('gallery-in','gallery-ready');
            art.querySelectorAll('.gallery-arrow').forEach(button=>button.disabled=false);
          },500);
        };
        art.querySelectorAll('.gallery-arrow').forEach(button=>button.disabled=true);
        if(item.type==='image'){
          const preload=new Image();preload.onload=finishSwap;preload.onerror=finishSwap;preload.src=item.src;
        }else finishSwap();
        return;
      }
      const gallery=art.dataset.gallery.split(',').filter(Boolean);
      let index=Number(art.dataset.index||0)+(arrow.classList.contains('gallery-next')?1:-1);
      index=(index+gallery.length)%gallery.length;
      galleryArts.forEach(name=>art.classList.remove('art-'+name));
      art.classList.add('art-'+gallery[index]);
      art.dataset.index=String(index);
      art.querySelector('.gallery-counter').textContent=`${index+1} / ${gallery.length}`;
      art.classList.remove('gallery-tap');
      requestAnimationFrame(()=>art.classList.add('gallery-tap'));
      window.setTimeout(()=>art.classList.remove('gallery-tap'),450);
      return;
    }
    const trigger = event.target.closest('.tour-open');
    const card=event.target.closest('.tour-card');
    if(!trigger&&(!card||event.target.closest('video,button,a,input,select,textarea')))return;
    const title=trigger?.dataset.tour||card?.querySelector('h3')?.textContent;
    const tour = window.TOURS.find(item => item.title === title);
    if (!tour) return;
    document.querySelector('#booking-tour').value = tour.title;
    document.querySelector('#dialog-tour-title').textContent = tour.title;
    const priceLink=document.querySelector('#dialog-tour-price');
    priceLink.textContent = tour.price;
    document.querySelector('#dialog-tour-description').textContent=tour.detail||'Подробности маршрута уточняются напрямую у Русланы.';
    const preferredDate=selectedCalendarDate?dateKey(selectedCalendarDate):'';
    dateField.dataset.iso=preferredDate>=minBookingDate?preferredDate:'';
    dateField.value=bookingDateText(dateField.dataset.iso);
    guestField.value='1';
    const previous=bookingCart[bookingCart.length-1];
    if(previous){
      document.querySelector('#booking-first').value=previous.first||'';
      document.querySelector('#booking-last').value=previous.last||'';
      document.querySelector('#booking-phone').value=previous.phone||'';
      document.querySelector('#booking-address').value=previous.address||'';
      guestField.value=String(previous.guests||1);
    }
    bookingGallery=(tour.media||[]).filter(item=>item.type==='image');
    bookingGalleryIndex=0;
    showBookingGallery(0);
    const promos=['Успей прокатиться!','Море уже ждёт','Ваш день — ваш маршрут','Пора ловить волну'];
    document.querySelector('#booking-promo').textContent=promos[Math.floor(Math.random()*promos.length)];
    dialog.showModal();
  });

  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  document.querySelector('#dialog-gallery-prev').addEventListener('click',()=>showBookingGallery(bookingGalleryIndex-1));
  document.querySelector('#dialog-gallery-next').addEventListener('click',()=>showBookingGallery(bookingGalleryIndex+1));
    document.querySelector('#dialog-tour-price').addEventListener('click',event=>{if(!priceAmount(event.currentTarget.textContent)){event.preventDefault();window.location.href='tel:+79881623294'}});
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  document.querySelector('#booking-guests').addEventListener('change',()=>{
    const guests=Number(guestField.value);
    guestField.setCustomValidity(guests>=1&&guests<=30&&Number.isInteger(guests)?'':'Укажите от 1 до 30 гостей.');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if(!dateField.dataset.iso){openBookingPicker();dateField.focus();return;}
    if (!form.reportValidity()) return;
    const value = id => document.querySelector(`#${id}`).value.trim();
    const tour=window.TOURS.find(item=>item.title===value('booking-tour'));
    if(!tour)return;
    bookingCart.push({tour:tour.title,price:tour.price,unitAmount:priceAmount(tour.price),note:tour.note,date:dateField.dataset.iso,time:value('booking-time'),guests:Number(guestField.value),first:value('booking-first'),last:value('booking-last'),name:`${value('booking-first')} ${value('booking-last')}`,phone:value('booking-phone'),address:value('booking-address'),comment:value('booking-comment')||''});
    saveCart();
    renderCart();
    const next=event.submitter?.value||'add';
    dialog.close();
    if(next==='checkout')openCheckout();
  });

  cartTrigger.addEventListener('click',openCheckout);
  headerCart.addEventListener('click',openCheckout);
  document.querySelector('#checkout-rec-prev').addEventListener('click',()=>updateCheckoutRecommendation(checkoutRecommendationIndex-1));
  document.querySelector('#checkout-rec-next').addEventListener('click',()=>updateCheckoutRecommendation(checkoutRecommendationIndex+1));
  document.querySelector('#checkout-to-payment').addEventListener('click',()=>{
    if(!bookingCart.length)return;
    document.querySelector('#checkout-stage-cart').hidden=true;
    document.querySelector('#checkout-stage-payment').hidden=false;
  });
  document.querySelector('#checkout-back-to-cart').addEventListener('click',()=>{
    document.querySelector('#checkout-stage-payment').hidden=true;
    document.querySelector('#checkout-stage-cart').hidden=false;
  });
  document.querySelector('#checkout-close').addEventListener('click',()=>checkoutDialog.close());
  checkoutDialog.addEventListener('click',event=>{if(event.target===checkoutDialog)checkoutDialog.close()});
  document.querySelector('#checkout-items').addEventListener('click',event=>{
    const button=event.target.closest('[data-cart-remove]');
    if(!button)return;
    bookingCart.splice(Number(button.dataset.cartRemove),1);
    saveCart();
    renderCart();
  });
  document.querySelector('#checkout-rec-link').addEventListener('click',event=>{
    const title=event.currentTarget.dataset.tour;
    checkoutDialog.close();
    window.setTimeout(()=>{
      const card=[...document.querySelectorAll('.tour-card')].find(item=>item.querySelector('h3')?.textContent===title);
      card?.scrollIntoView({behavior:'smooth',block:'center'});
      card?.classList.add('tour-recommended');
      window.setTimeout(()=>card?.classList.remove('tour-recommended'),1800);
    },120);
  });
  document.querySelector('#checkout-paid').addEventListener('click',()=>{
    if(!bookingCart.length){openCheckout();return;}
    const lines=['Здравствуйте! Я оплатил(а) экскурсии. Пожалуйста, подтвердите заказ:',...bookingCart.map(item=>`${item.tour} · ${item.date} · ${item.time} · ${item.guests} чел. · ${item.price}`),'Контакт: '+bookingCart[0].name+', '+bookingCart[0].phone,'Место встречи: '+bookingCart[0].address,...(bookingCart[0].comment?['Комментарий: '+bookingCart[0].comment]:[])];
    window.open('https://max.ru/:share?text='+encodeURIComponent(lines.join('\n')),'_blank','noopener');
  });

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.desktop-nav');
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('open', !expanded);
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.classList.remove('open'); menuButton.setAttribute('aria-expanded','false');
  }));

  render();
  renderCart();
})();
