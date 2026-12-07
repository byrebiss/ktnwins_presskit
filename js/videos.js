/* ВИДЕО (режим «Видео»): сетка 16:9 — сначала YouTube, затем наши видео.
   YOUTUBE — ссылки на YouTube, по одной в строке (подойдут youtu.be/…, youtube.com/watch?v=…, /shorts/…).
   VIDEOS  — наши видео (исходники в папке video, веб-версии MP4 в video/web). title — подпись, poster — превью-кадр. */
window.YOUTUBE = [
  'https://www.youtube.com/watch?v=xIIw6XSoOQ4',
];

window.VIDEOS = [
  { title:'live · on stage', src:'video/web/ktn-live.mp4',      poster:'video/web/ktn-live.jpg' },
  { title:'set recap',       src:'video/web/ktn-backstage.mp4', poster:'video/web/ktn-backstage.jpg' },
  { title:'night set',       src:'video/web/ktn-set-01.mp4',    poster:'video/web/ktn-set-01.jpg' },
  { title:'all night',       src:'video/web/ktn-set-02.mp4',    poster:'video/web/ktn-set-02.jpg' },
  { title:'behind the decks',src:'video/web/ktn-set-03.mp4',    poster:'video/web/ktn-set-03.jpg' }
];
