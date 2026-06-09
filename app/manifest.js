export default function manifest() {
  return {
    name: 'El Closet de Wendy',
    short_name: 'Closet Wendy',
    description: 'Tienda virtual de moda premium en Costa Rica',
    start_url: '/',
    display: 'standalone',
    background_color: '#FEFCF8',
    theme_color: '#C9506A',
    icons: [
      { src: '/logo.jpg', sizes: '192x192', type: 'image/jpeg' },
      { src: '/logo.jpg', sizes: '512x512', type: 'image/jpeg' },
    ],
  };
}
