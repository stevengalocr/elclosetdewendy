import './globals.css';

export const metadata = {
  title: 'El Closet de Wendy — Tu estilo, tus marcas',
  description:
    'Tienda virtual de moda premium en Costa Rica. Alo Yoga, Nike, Lululemon, Coach y más. Envíos a todo el país.',
  openGraph: {
    title: 'El Closet de Wendy',
    description: 'Tu estilo, tus marcas 💗',
    type: 'website',
    images: [{ url: '/logo.jpg', width: 1200, height: 1200, alt: 'El Closet de Wendy' }],
  },
};

export const viewport = {
  themeColor: '#C9506A',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
