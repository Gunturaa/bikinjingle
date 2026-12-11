export const BRAND = {
  name: 'Bikin Jingle',
  wordmark: 'BIKINJINGLE',
  tagline: 'Kami adalah pembuat Jingle, Himne & Mars terbaik untuk Anda.',
  heroDescription:
    'Kami adalah pembuat Jingle, Himne & Mars terbaik untuk Anda, yang mampu mengubah brief tertulis menjadi musik yang Anda inginkan.',
  contactSubcopy: 'Butuh layanan jasa pembuatan Jingle, Himne & Mars? Hubungi kami.',
  parentName: 'Waiwaistudio.com',
  parentUrl: 'https://waiwaistudio.com/',
  establishedYear: 2010,
  logoLightUrl: '/images/logo-header.png',
  logoDarkUrl: '/images/logo-footer.png',
  email: 'waiwaistudio@gmail.com',
  secondaryEmail: 'info@waiwaistudio.com',
  admins: [
    {
      id: 'admin-1',
      label: 'Admin 1',
      phoneDisplay: '+62 818-0273-1947',
      waBase: 'https://wa.me/6281802731947'
    },
    {
      id: 'admin-2',
      label: 'Admin 2',
      phoneDisplay: '+62 821-2546-0788',
      waBase: 'https://wa.me/6282125460788'
    }
  ]
};

// Exact 3 services listed on bikinjingle.com ("SERVIS KAMI")
export const SERVICES = [
  {
    id: 'produksi',
    icon: 'wave',
    number: '01',
    title: 'Produksi Jingle, Himne & Mars',
    shortDesc:
      'Produksi jingle, himne & mars untuk kebutuhan bisnis dan korporasi, organisasi, sekolah, dan pemerintahan.',
    briefValue: 'Produksi Jingle, Himne & Mars',
    sampleVideoId: 'T8WlFFEN764',
    sampleLabel: 'Dengar Contoh'
  },
  {
    id: 'reproduksi',
    icon: 'audio-brand',
    number: '02',
    title: 'Re-produksi Jingle, Himne & Mars',
    shortDesc:
      'Re-produksi jingle, himne & mars yang telah Anda miliki dengan menggunakan teknologi perekaman dan karakter suara yang modern.',
    briefValue: 'Re-produksi Jingle, Himne & Mars',
    sampleVideoId: '7VXz3OvZUrc',
    sampleLabel: 'Dengar Contoh'
  },
  {
    id: 'mixing-mastering',
    icon: 'sliders',
    number: '03',
    title: 'Mixing & Mastering Musik',
    shortDesc: 'Mixing & Mastering Musik (Berstandar Apple iTunes & Spotify).',
    briefValue: 'Mixing & Mastering Musik',
    sampleVideoId: '3aX1scX2i9k',
    sampleLabel: 'Dengar Contoh'
  },
  {
    id: 'distribusi-digital',
    icon: 'globe',
    number: '04',
    title: 'Distribusi ke Platform Digital',
    shortDesc:
      'Setiap jingle, himne, atau mars dapat didistribusikan secara resmi ke Spotify, YouTube Music, Apple Music, TikTok, dan berbagai platform streaming digital lainnya.',
    briefValue: 'Distribusi ke Platform Digital',
    sampleVideoId: '55N7BIj5FOo',
    sampleLabel: 'Dengar Contoh',
    platforms: ['Spotify', 'YouTube Music', 'Apple Music', 'TikTok & Lainnya']
  }
];

// Exact "TENTANG KAMI" & "TIM KAMI" statements from bikinjingle.com
export const ABOUT_CONTENT = {
  aboutTitle: 'Tentang Kami',
  aboutText:
    'Bikinjingle.com adalah perusahaan rintisan di bidang audio yang memfokuskan dirinya dalam pembuatan Jingle, Himne & Mars. Bikinjingle.com merupakan anak perusahaan dari Waiwaistudio.com yang telah berdiri sejak tahun 2010 dan terkenal akan kualitas karya-karya mereka dalam menangani klien-klien nasional maupun internasional.',
  teamTitle: 'Tim Kami',
  teamText:
    'Kami beranggotakan komposer-komposer ternama, yang telah banyak memenangkan kompetisi dalam bidang pembuatan Jingle, Himne & Mars. Juga ditambah dengan grup paduan suara yang telah memenangkan kompetisi paduan suara internasional. Kami di sini, kami memberikan kemudahan bagi proses pembuatan Jingle, Himne & Mars perusahaan Anda.'
};

export const PORTFOLIO_CATEGORIES = [
  { id: 'semua', label: 'Semua Karya' },
  { id: 'jingle', label: 'Jingle' },
  { id: 'mars-himne', label: 'Mars & Korporasi' },
  { id: 'remake-variasi', label: 'Re-Make & Variasi' },
  { id: 'audio-logo-instansi', label: 'Audio Logo & Instansi' }
];

// 40 unique portfolio tracks extracted directly from bikinjingle.com and bikinjingle.com/portfolio/.
// First 9 tracks match the exact 9 videos featured on the bikinjingle.com homepage.
export const PORTFOLIO_TRACKS = [
  { id: 'T8WlFFEN764', client: 'Toys Kingdom', title: 'Jingle Toys Kingdom', category: 'jingle', featured: true, badge: 'Jingle' },
  { id: 'nKHwZjctVWA', client: 'Kidzoona', title: 'Jingle Kidzoona', category: 'jingle', featured: true, badge: 'Jingle' },
  { id: 'WjPQWk2nWy8', client: 'Maestro Mayonaise', title: 'Jingle Maestro Mayonaise', category: 'jingle', featured: true, badge: 'Jingle' },
  { id: 'iYf0q8e7-o8', client: 'Hashmicro', title: 'Jingle Hashmicro', category: 'jingle', featured: true, badge: 'Jingle' },
  { id: 'QsFfu4NvtVY', client: 'Savoria', title: 'Mars Savoria', category: 'mars-himne', featured: true, badge: 'Mars' },
  { id: '3aX1scX2i9k', client: 'Mixue x Coocaa', title: 'Mixue x Coocaa TV Jingle', category: 'jingle', featured: true, badge: 'TV Jingle' },
  { id: 'q7BQ-Zx0bkg', client: 'Delmonte', title: 'Jingle Delmonte', category: 'jingle', featured: true, badge: 'Jingle' },
  { id: 'NYp-rZv7yEI', client: 'Aku Pintar', title: 'Jingle Aku Pintar versi Hip Hop', category: 'remake-variasi', featured: true, badge: 'Hip Hop' },
  { id: 'y512hjCw6Ck', client: 'BP2KY Yogyakarta', title: 'Jingle Badan Promosi Pariwisata Kota Yogyakarta', category: 'audio-logo-instansi', featured: true, badge: 'Instansi' },
  { id: 'iyLL1aJvDMk', client: 'Astra International', title: 'Mars Astra International', category: 'mars-himne', featured: false, badge: 'Mars' },
  { id: '1r4mFlPYE4k', client: 'Alfamart', title: 'Jingle Alfamart', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'dVtXYaHe7C8', client: 'Gramedia', title: 'Jingle Gramedia', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'pIqHiiz7hGo', client: 'Hotel Santika', title: 'Hotel Santika (Corporate Song)', category: 'mars-himne', featured: false, badge: 'Korporasi' },
  { id: 'CjO-5bA8Kts', client: 'Pasta Gigi Enzim', title: 'Jingle Pasta Gigi Enzim', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '7VXz3OvZUrc', client: 'Generali', title: 'Re-Make Jingle Generali', category: 'remake-variasi', featured: false, badge: 'Re-Make' },
  { id: 'FwrQ90xUuoI', client: 'Bank Mayora', title: 'Jingle Bank Mayora', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'qf0CZolSCI4', client: 'Koperasi Astra', title: 'Mars Koperasi Astra', category: 'mars-himne', featured: false, badge: 'Mars' },
  { id: 'blmZI4KU4pg', client: 'Rumah Sakit Helsa', title: 'Jingle Rumah Sakit Helsa', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '55N7BIj5FOo', client: 'Benings Indonesia', title: 'Benings Indonesia TikTok Music Campaign', category: 'jingle', featured: false, badge: 'Kampanye' },
  { id: 'c_NnQQ3n-Zg', client: 'Yourpay Indonesia', title: 'Audio Logo Yourpay Indonesia', category: 'audio-logo-instansi', featured: false, badge: 'Audio Logo' },
  { id: 'Od9rtg_uiss', client: 'Aku Pintar', title: 'Jingle Aku Pintar versi Jazz', category: 'remake-variasi', featured: false, badge: 'Jazz' },
  { id: 'bzGZbSaXbAc', client: 'Aku Pintar', title: 'Jingle Aku Pintar versi EDM', category: 'remake-variasi', featured: false, badge: 'EDM' },
  { id: 'LCIyCPcxP_Q', client: 'Aku Pintar', title: 'Jingle Aplikasi Aku Pintar', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '_7eEC8xTuaM', client: 'IUIGA Indonesia', title: 'Jingle IUIGA Indonesia', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'Z8dxDma4XdI', client: 'Bapelkes Semarang', title: 'Jingle Bapelkes Semarang (Badan Pelatihan Kesehatan)', category: 'audio-logo-instansi', featured: false, badge: 'Instansi' },
  { id: 'YKPD90LnZ90', client: 'MSIS Media Selular Indonesia', title: 'Audio Logo MSIS Media Selular Indonesia', category: 'audio-logo-instansi', featured: false, badge: 'Audio Logo' },
  { id: 'ZLhnRXR1TqI', client: 'MSIS Media Selular Indonesia', title: 'Jingle MSIS Media Selular Indonesia', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '7bl1yhoUErI', client: 'Kantingan Mentaya', title: 'Jingle Kantingan Mentaya versi Pop Bahasa Dayak', category: 'remake-variasi', featured: false, badge: 'Variasi' },
  { id: 'gFrGbhLTC2U', client: 'Kantingan Mentaya', title: 'Jingle Kantingan Mentaya versi Pop Bahasa Indonesia', category: 'remake-variasi', featured: false, badge: 'Variasi' },
  { id: '_n4vcgr5hOY', client: 'Kantingan Mentaya', title: 'Jingle Kantingan Mentaya versi Up Beat Bahasa Dayak', category: 'remake-variasi', featured: false, badge: 'Variasi' },
  { id: 'lRBDKyoylv8', client: 'Kantingan Mentaya', title: 'Jingle Kantingan Mentaya versi Up Beat Bahasa Indonesia', category: 'remake-variasi', featured: false, badge: 'Variasi' },
  { id: '8cvHSX_0VNw', client: 'Protea Nutri Cosmetindo', title: 'Jingle Protea Nutri Cosmetindo', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '4Mc2Iod7OE4', client: 'Tofu Tofu Daebak', title: 'Jingle Tofu Tofu Daebak', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '-LsYw5HgxnU', client: 'Complete Selular', title: 'Jingle Complete Selular', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'npX_jVXcMqc', client: 'Complete Me', title: 'Jingle Complete Me', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '6eWqEYi132A', client: 'Complete Mulia', title: 'Jingle Complete Mulia', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'Apo7ZbW3gtg', client: 'Top Selular', title: 'Jingle Top Selular', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'N_BYw77Ffjs', client: 'Toko Mas AnAn', title: 'Jingle Toko Mas AnAn', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: 'Q-GQs9ITDQQ', client: 'Sadekang Sekukang', title: 'Sadekang Sekukang', category: 'jingle', featured: false, badge: 'Jingle' },
  { id: '3RDkJLk5cl8', client: 'Aku Mampu', title: 'Jingle Aku Mampu', category: 'jingle', featured: false, badge: 'Jingle' }
];

// Exact 8 client logos from bikinjingle.com ("KLIEN KAMI")
export const CLIENTS = [
  {
    name: 'Astra International',
    logoUrl: '/images/clients/astra.png',
    videoId: 'iyLL1aJvDMk',
    workTitle: 'Mars Astra International'
  },
  {
    name: 'Bank Mayora',
    logoUrl: '/images/clients/bank-mayora.png',
    videoId: 'FwrQ90xUuoI',
    workTitle: 'Jingle Bank Mayora'
  },
  {
    name: 'BP2KY Yogyakarta',
    logoUrl: '/images/clients/bp2ky.png',
    videoId: 'y512hjCw6Ck',
    workTitle: 'Jingle Badan Promosi Pariwisata Kota Yogyakarta'
  },
  {
    name: 'Generali Investments',
    logoUrl: '/images/clients/generali.png',
    videoId: '7VXz3OvZUrc',
    workTitle: 'Re-Make Jingle Generali'
  },
  {
    name: 'Rumah Sakit Helsa',
    logoUrl: '/images/clients/helsa.png',
    videoId: 'blmZI4KU4pg',
    workTitle: 'Jingle Rumah Sakit Helsa'
  },
  {
    name: 'Koperasi Astra',
    logoUrl: '/images/clients/koperasi-astra.png',
    videoId: 'qf0CZolSCI4',
    workTitle: 'Mars Koperasi Astra'
  },
  {
    name: 'UNICEF',
    logoUrl: '/images/clients/unicef.png',
    videoId: null,
    workTitle: null
  },
  {
    name: 'Aku Pintar',
    logoUrl: '/images/clients/aku-pintar.png',
    videoId: 'NYp-rZv7yEI',
    workTitle: 'Jingle Aku Pintar versi Hip Hop'
  }
];

export const BRIEF_OPTIONS = {
  services: [
    'Produksi Jingle, Himne & Mars',
    'Re-produksi Jingle, Himne & Mars',
    'Mixing & Mastering Musik',
    'Distribusi ke Platform Digital'
  ],
  references: [
    { label: 'Jingle Toys Kingdom', trackId: 'T8WlFFEN764' },
    { label: 'Mixue x Coocaa TV Jingle', trackId: '3aX1scX2i9k' },
    { label: 'Mars Astra International', trackId: 'iyLL1aJvDMk' },
    { label: 'Jingle Aku Pintar versi Hip Hop', trackId: 'NYp-rZv7yEI' },
    { label: 'Re-Make Jingle Generali', trackId: '7VXz3OvZUrc' }
  ]
};

export function getYoutubeThumb(videoId) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/maxresdefault.jpg`;
}

export function getYoutubeThumbFallback(videoId) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
}

export function getYoutubeEmbedUrl(videoId, autoplay = true, startSec = 0) {
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    autoplay: autoplay ? '1' : '0'
  });
  if (startSec > 0) {
    params.set('start', String(Math.floor(startSec)));
  }
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
}

export function getYoutubeWatchUrl(videoId) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}
