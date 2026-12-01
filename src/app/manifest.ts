import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.nume,
    short_name: 'Nou-născutul',
    description: site.descriere,
    lang: 'ro',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fbf9f5',
    theme_color: '#3f5e49',
    icons: [
      { src: '/pictograma-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/pictograma-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/pictograma-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Semne de alarmă', url: '/semne-de-alarma' },
      { name: 'Jurnal', url: '/instrumente/jurnal' },
    ],
  };
}
