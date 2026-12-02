// Меняйте здесь названия, описания и цены. Фото и видео лежат в ./assets/tours.
const gallery=(slug,photos,video=false)=>[
  ...(photos?Array.from({length:photos},(_,i)=>({type:'image',src:`./assets/tours/${slug}-${String(i+1).padStart(2,'0')}.webp`,alt:`${slug}, фото ${i+1}`})):[{type:'image',src:`./assets/tours/${slug}-preview.webp`,alt:`${slug}, видео-превью`}]),
  ...(video?[{type:'video',src:`./assets/tours/${slug}-clip.mp4`,poster:photos?`./assets/tours/${slug}-01.webp`:`./assets/tours/${slug}-preview.webp`}]:[])
];
const jeepGallery=(vehicle)=>[
  ...Array.from({length:4},(_,i)=>({type:'image',src:`./assets/tours/igristy-${String(i+1).padStart(2,'0')}.webp`,alt:'Горный маршрут и водопады'})),
  ...Array.from({length:4},(_,i)=>({type:'image',src:`./assets/tours/${vehicle}-${String(i+1).padStart(2,'0')}.webp`,alt:'Автомобиль для джипинг-экскурсии'})),
  {type:'video',src:`./assets/tours/${vehicle}-clip.mp4`,poster:`./assets/tours/${vehicle}-01.webp`}
];
window.TOURS = [
  {category:'sea',title:'Морская прогулка на теплоходе',detail:'Побережье, открытое море и купание в тёплый сезон.',price:'от 1 200 ₽',note:'1 или 2 часа',art:'sea',media:gallery('teplokhod',8,true)},
  {category:'sea',title:'Ночная дискотека на теплоходе',detail:'Вечерняя прогулка с музыкой, танцами и видом на ночное побережье.',price:'2 000 ₽ взрослый',note:'Детский билет — 1 500 ₽',art:'yacht',media:gallery('teplokhod',8,true)},
  {category:'sea',title:'Пенная дискотека',detail:'Вечерняя программа на теплоходе для яркого отдыха у моря.',price:'2 000 ₽ взрослый',note:'Детский билет — 1 500 ₽',art:'sea',media:gallery('teplokhod',8,true)},
  {category:'sea',title:'Яхта «Аксиния»',detail:'Морская прогулка на яхте с видами на побережье и остановкой для купания.',price:'2 500 ₽ взрослый',note:'Детский билет — 1 500 ₽ до 10 лет',art:'yacht',media:gallery('aksinia',2,true)},
  {category:'sea',title:'Катамаран «Баунти»',detail:'Морская прогулка на катамаране: просторная палуба, море и красивые виды.',price:'от 2 500 ₽',note:'Детский тариф уточняйте',art:'yacht',media:gallery('bounty',4,true)},
  {category:'sea',title:'Рыбалка на «Адмирале Ушакове»',detail:'Морская рыбалка на судне «Адмирал Ушаков». Снасти и длительность уточняйте при бронировании.',price:'от 2 000 ₽',note:'2 или 3 часа',art:'fishing',media:gallery('admiral-ushakov',8,true)},
  {category:'sea',title:'Рыбалка «Марлин»',detail:'Выход в море на рыбалку на катере «Марлин».',price:'от 2 000 ₽',note:'Программа и время уточняются',art:'fishing',media:gallery('marlin',1)},
  {category:'sea',title:'Скоростной катер',detail:'Динамичный морской маршрут, ветер и панорамы Лазаревского с воды.',price:'от 2 000 ₽',note:'Стоимость зависит от программы',art:'boat',media:gallery('speedboat',3,true)},
  {category:'sea',title:'Дайвинг в Чёрном море',detail:'Первое знакомство с подводным миром Чёрного моря с инструктором.',price:'3 900 ₽',note:'Для взрослых',art:'diving',media:gallery('diving',8,true)},
  {category:'sea',title:'Катер «Джон Сильвер»',detail:'Морская прогулка на легендарном судне «Джон Сильвер».',price:'от 2 000 ₽',note:'Маршрут и длительность уточняйте',art:'boat',media:gallery('john-silver',8,true)},
  {category:'sea',title:'Яхта «Алые паруса»',detail:'Прогулка под парусами вдоль побережья Лазаревского.',price:'от 2 500 ₽',note:'Детский тариф уточняйте',art:'yacht',media:gallery('scarlet-sails',8)},
  {category:'land',title:'Джипинг в аул Тхагапш',detail:'Горный маршрут в Тхагапш. Выезды в 09:00 и 13:00; время можно согласовать. После бронирования водитель свяжется с вами, зафиксирует выезд и всё объяснит.',price:'Стоимость уточняется',note:'Выезды · 09:00 / 13:00',art:'falls',media:jeepGallery('prado-78')},
  {category:'land',title:'Джипинг в аул Аше',detail:'Поездка в аул Аше. Вечером возможен концерт за дополнительную плату. Выезды в 09:00 и 13:00, время можно сместить по договорённости. Водитель свяжется после бронирования и подтвердит детали.',price:'Стоимость уточняется',note:'Выезды · 09:00 / 13:00',art:'mountain',media:jeepGallery('prado-120')},
  {category:'land',title:'Джипинг на 33 водопада',detail:'Поездка к каскадам 33 водопадов. Выезды в 09:00 и 13:00; при необходимости время можно согласовать. После бронирования водитель свяжется, зафиксирует выезд и всё объяснит.',price:'Стоимость уточняется',note:'Выезды · 09:00 / 13:00',art:'falls',media:jeepGallery('prado-78')},
  {category:'land',title:'Джипинг в каньон Прохладный',detail:'Горная поездка к каньону Прохладный. Выезды в 09:00 и 13:00, время можно сместить по договорённости. Водитель свяжется после бронирования, зафиксирует время и расскажет детали.',price:'Стоимость уточняется',note:'Выезды · 09:00 / 13:00',art:'mountain',media:jeepGallery('prado-120')},
  {category:'land',title:'Квадроциклы',detail:'Маршрут по горным дорогам и лесным тропам.',price:'5 000 ₽',note:'За квадроцикл · 2 часа',art:'quad',media:gallery('quad-tourists',8,true)},
  {category:'land',title:'Конные прогулки',detail:'Прогулка верхом по живописным окрестностям.',price:'2 800 ₽',note:'Около 2 часов',art:'horses'},
  {category:'land',title:'Горная рыбалка',detail:'Рыбалка и отдых в горах. Стоимость зависит от тарифа.',price:'от 550 ₽',note:'Взрослый — 2 500 ₽',art:'mountain',media:gallery('mountain-fishing',0,true)},
  {category:'trips',title:'Красная Поляна',detail:'Горные курорты и красивые виды по дороге в Сочи.',price:'от 3 500 ₽',note:'Автобусная экскурсия',art:'mountain'},
  {category:'trips',title:'Золотое кольцо Абхазии',detail:'Большая поездка по главным природным и историческим местам Абхазии, включая Гегский водопад.',price:'Цена уточняется',note:'Стоимость зависит от возраста',art:'abkhazia',media:gallery('gegsky',0,true)},
  {category:'trips',title:'Обзорный Сочи',detail:'Поездка по главным достопримечательностям города.',price:'2 700 ₽',note:'Автобусная экскурсия',art:'sochi'},
  {category:'trips',title:'Олимпийское наследие',detail:'Поездка по олимпийским объектам и парку.',price:'6 200 ₽',note:'Экскурсия по Сочи',art:'sochi'},
  {category:'trips',title:'33 водопада и шоу',detail:'День среди горной природы и местных традиций.',price:'2 500 ₽',note:'Автобусная экскурсия',art:'falls'},
  {category:'trips',title:'Озёра Любви · Солох-Аул',detail:'Загородная экскурсия в горные окрестности.',price:'3 300 ₽',note:'Автобусная экскурсия',art:'lake'},
  {category:'trips',title:'Пять храмов Лазаревского',detail:'Познакомьтесь с историей и архитектурой местных храмов.',price:'1 700 ₽',note:'Экскурсия по Лазаревскому',art:'sochi'},
  {category:'trips',title:'Индивидуальный тур по Сочи',detail:'Красная Поляна и Олимпийский парк с вечерними фонтанами.',price:'Цена договорная',note:'До 7 человек · целый день',art:'road'},
  {category:'trips',title:'Индивидуальный тур по водопадам',detail:'Персональный маршрут по водопадам в окрестностях Лазаревского.',price:'Цена договорная',note:'До 7 человек · целый день',art:'falls'},
  {category:'trips',title:'Индивидуальный тур в Абхазию',detail:'Маршрут по Абхазии, включая Белые скалы и Гегский водопад.',price:'Цена договорная',note:'До 7 человек · целый день',art:'abkhazia'},
  {category:'transfer',title:'Трансфер Сочи — Лазаревское — Сочи',detail:'Индивидуальная поездка из аэропорта до Лазаревского и обратно, в обе стороны.',price:'Цена договорная',note:'Туда и обратно · сообщите номер рейса и адрес',art:'road'},
  {category:'stay',title:'Жильё в Лазаревском',detail:'Поможем подобрать вариант размещения под даты и состав гостей.',price:'Стоимость по запросу',note:'Свободные даты уточняйте',art:'stay'}
];

