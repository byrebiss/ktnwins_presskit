/* МУЗЫКА
   TRACKS    — миксы (папка mixs). title — название, len — длительность, desc — подпись, audio — путь к mp3.
   ORIGINALS — оригинальные треки (папка tracks). audio подставляется само из js/originals-files.js,
               который пишет скрипт convert-tracks.command (совпадение по названию файла и title).
               ym — ссылка на трек в Яндекс Музыке: по ней встраивается плеер в блоке «Слушать на Яндекс Музыке».
   YANDEX_ARTIST — ссылка на страницу артиста. */
window.TRACKS = [
  { title:'PRE PARTY VOL.1',      len:'1:01:14', desc:'KTNWINS live DJ set — pre party.',  audio:'mixs/pre-party-vol-1.mp3' },
  { title:'INDIE TECH',           len:'1:02:02', desc:'Indie dance / tech house.',          audio:'mixs/indie-tech.mp3' },
  { title:'INDIE TECH 2',         len:'1:00:15', desc:'Indie dance / tech house, часть вторая.', audio:'mixs/indie-tech-2.mp3' },
  { title:'INDIE TECH · SOBAKI',  len:'1:08:22', desc:'Indie dance / tech house.',          audio:'mixs/indie-tech-sobaki.mp3' },
  { title:'KRISHA HOUSE',         len:'1:05:55', desc:'House.',                             audio:'mixs/krisha-house.mp3' },
  { title:'HOUSE · STARYI SET',   len:'54:25',   desc:'House — из старых сетов.',           audio:'mixs/house-staryi-set.mp3' },
  { title:'MINIMAL DEEP',         len:'1:15:30', desc:'Minimal / deep. Error 15:30.',       audio:'mixs/minimaldeep-error-15-30.mp3' },
  { title:'TAU',                  len:'1:31:33', desc:'Сет TAU.',                           audio:'mixs/tau.mp3' },
  { title:'ЦСК',                  len:'26:31',   desc:'Сет ЦСК.',                           audio:'mixs/csk.mp3' }
];

window.ORIGINALS = [
  { title:'Make Me Feel',   artist:'KTNWINS',       ym:'https://music.yandex.ru/album/41790787/track/150740392' },
  { title:'Casablanca',     artist:'ARRÉ, KTNWINS', ym:'https://music.yandex.ru/album/37646958/track/141520858' },
  { title:'How Do We Feel', artist:'KTNWINS',       ym:'https://music.yandex.ru/album/42055010/track/151307970' }
];

/* плееры Яндекс Музыки — в этом порядке */
window.YANDEX_TRACKS = [
  'https://music.yandex.ru/album/41790787/track/150740392',
  'https://music.yandex.ru/album/37646958/track/141520858',
  'https://music.yandex.ru/album/42055010/track/151307970'
];
window.YANDEX_ARTIST = 'https://music.yandex.ru/artist/24532869';
