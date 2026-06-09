'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase, isConfigured, BUSINESS_ID } from '../lib/supabase';

/* ─── DEFAULTS ─────────────────────────────────────── */
const DEMO_CONFIG = {
  name: 'El Closet de Wendy',
  whatsapp: '50688888888',
  instagram: 'el_closet.de.wendy',
  description: 'Tienda virtual de moda premium en Costa Rica',
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const DEMO_PRODUCTS = [
  {
    id: 'demo-1',
    name: 'Legging High Waist Power',
    category: 'Alo Yoga',
    description:
      'Legging de alto rendimiento con cintura alta compresiva. Tela ultra suave con cuatro vías de estiramiento, perfecta para yoga, pilates y tu vida activa. Acabado mate que esconde costuras.',
    price: 89000,
    duo_price: 165000,
    images: [],
    sizes: SIZES,
    badge: 'Más Vendida',
    featured: true,
  },
  {
    id: 'demo-2',
    name: 'Top Deportivo Dri-FIT',
    category: 'Nike',
    description:
      'Top de entrenamiento con tecnología Dri-FIT que aleja la humedad del cuerpo. Fit ajustado con soporte ligero. Detalles de mesh en la espalda para mayor ventilación.',
    price: 45000,
    duo_price: 82000,
    images: [],
    sizes: SIZES,
    badge: 'Oferta Dúo',
    featured: true,
  },
  {
    id: 'demo-3',
    name: 'Legging Align 25"',
    category: 'Lululemon',
    description:
      'El legging más suave de Lululemon. Tela Nulu ligera que se siente como una segunda piel. Perfecta para yoga, días en casa o salir en estilo. Disponible en varios colores.',
    price: 95000,
    duo_price: null,
    images: [],
    sizes: SIZES,
    badge: null,
    featured: false,
  },
  {
    id: 'demo-4',
    name: 'Sports Bra con Acolchado',
    category: 'Nike',
    description:
      'Sports bra de soporte medio con tecnología Dri-FIT. Diseño cruzado en la espalda con correa ajustable. Copas removibles y cierre frontal para máxima comodidad.',
    price: 38000,
    duo_price: 68000,
    images: [],
    sizes: SIZES,
    badge: 'Dúo',
    featured: false,
  },
  {
    id: 'demo-5',
    name: 'Set Coordenado Studio',
    category: 'Alo Yoga',
    description:
      'Set completo de top y legging Alo Yoga. Diseño coordinado premium para tus sesiones de entrenamiento o para salir con un look sofisticado y deportivo.',
    price: 135000,
    duo_price: null,
    images: [],
    sizes: SIZES,
    badge: 'Exclusivo',
    featured: false,
  },
  {
    id: 'demo-6',
    name: 'Bolso Tote Premium',
    category: 'Alo Yoga',
    description:
      'Bolso tote de Alo Yoga en lona resistente. Amplio compartimiento interior, bolsillo lateral para botella y correas reforzadas. El accesorio perfecto para el gym o el día a día.',
    price: 55000,
    duo_price: null,
    images: [],
    sizes: null,
    badge: null,
    featured: false,
  },
];

/* ─── HELPERS ─────────────────────────────────────── */
const fmt = (n) => '₡' + Number(n).toLocaleString('es-CR');

const getImg = (images) => {
  if (!images || images.length === 0) return null;
  const src = images[0];
  return typeof src === 'string' && src.length > 0 ? src : null;
};

const PROVINCES = ['San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'];

/* ─── ICONS ─────────────────────────────────────── */
const CartIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </svg>
);

const WaIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const InstaIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
);

/* ═══════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════ */
export default function Home() {
  /* ── State ── */
  const [config, setConfig]             = useState(DEMO_CONFIG);
  const [products, setProducts]         = useState(DEMO_PRODUCTS);
  const [loading, setLoading]           = useState(false);
  const [navScrolled, setNavScrolled]   = useState(false);
  const [modalProduct, setModalProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedOpt, setSelectedOpt]   = useState('single');
  const [cart, setCart]                 = useState([]);
  const [cartOpen, setCartOpen]         = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confOpen, setConfOpen]         = useState(false);
  const [orderId, setOrderId]           = useState(null);
  const [submitting, setSubmitting]     = useState(false);

  const sparklesRef = useRef(null);
  const formRef     = useRef(null);

  const total = cart.reduce((s, c) => s + c.price, 0);

  /* ── Fetch from BilBildin / Supabase ── */
  useEffect(() => {
    if (!isConfigured || !supabase) return;

    const run = async () => {
      setLoading(true);

      const [bizRes, prodRes] = await Promise.all([
        supabase
          .from('businesses')
          .select('name, theme_config, status')
          .eq('id', BUSINESS_ID)
          .single(),
        supabase
          .from('products')
          .select('id, name, slug, description, price, duo_price, images, category, featured, stock_quantity, metadata')
          .eq('business_id', BUSINESS_ID)
          .eq('status', 'visible')
          .order('featured', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (bizRes.data && bizRes.data.status === 'active') {
        const tc = bizRes.data.theme_config || {};
        setConfig({
          name:        bizRes.data.name,
          whatsapp:    tc.whatsapp    || DEMO_CONFIG.whatsapp,
          instagram:   tc.instagram   || DEMO_CONFIG.instagram,
          description: tc.description || DEMO_CONFIG.description,
        });
      }

      if (prodRes.data && prodRes.data.length > 0) {
        setProducts(
          prodRes.data.map((p, i) => ({
            ...p,
            sizes: p.metadata?.sizes ?? SIZES,
            badge: p.featured
              ? 'Destacado'
              : p.duo_price
              ? 'Oferta Dúo'
              : null,
            featured: i === 0 || p.featured,
          }))
        );
      }

      setLoading(false);
    };

    run();
  }, []);

  /* ── Body scroll lock ── */
  useEffect(() => {
    const locked = modalProduct || cartOpen || checkoutOpen || confOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [modalProduct, cartOpen, checkoutOpen, confOpen]);

  /* ── Nav scroll ── */
  useEffect(() => {
    const handle = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);

  /* ── Scroll reveal ── */
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.sf').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [products]);

  /* ── Sparkles ── */
  useEffect(() => {
    const wrap = sparklesRef.current;
    if (!wrap) return;

    const spawn = () => {
      const el  = document.createElement('div');
      el.className = 'sparkle';
      const size   = 8 + Math.random() * 18;
      const isGold = Math.random() > 0.5;
      const color  = isGold ? '#C9984A' : '#E8819E';
      const op     = (0.28 + Math.random() * 0.55).toFixed(2);
      const dur    = 6 + Math.random() * 9;
      const delay  = Math.random() * 6;
      el.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;`;
      el.innerHTML = `<svg viewBox="0 0 20 20" width="${size}" height="${size}"><path d="M10 0l2.35 7.65L20 10l-7.65 2.35L10 20l-2.35-7.65L0 10l7.65-2.35z" fill="${color}" opacity="${op}"/></svg>`;
      wrap.appendChild(el);
      setTimeout(() => el.remove(), (dur + delay + 2) * 1000);
    };

    for (let i = 0; i < 16; i++) setTimeout(spawn, i * 380);
    const iv = setInterval(spawn, 900);
    return () => clearInterval(iv);
  }, []);

  /* ── Cart / Modal handlers ── */
  const openModal = (p) => {
    setModalProduct(p);
    setSelectedSize(p.sizes?.[0] ?? null);
    setSelectedOpt('single');
  };
  const closeModal = () => setModalProduct(null);

  const currentPrice = () => {
    if (!modalProduct) return 0;
    return selectedOpt === 'duo' && modalProduct.duo_price
      ? modalProduct.duo_price
      : modalProduct.price;
  };

  const addToCart = () => {
    if (!modalProduct) return;
    if (modalProduct.sizes?.length && !selectedSize) return;

    const isDuo = selectedOpt === 'duo' && modalProduct.duo_price;
    const key   = `${modalProduct.id}-${selectedSize ?? 'one'}-${selectedOpt}`;
    const label = selectedSize
      ? `Talla ${selectedSize}${isDuo ? ' · 2 uds' : ''}`
      : isDuo ? '2 unidades' : '1 unidad';

    setCart((prev) =>
      prev.find((c) => c.key === key)
        ? prev
        : [
            ...prev,
            {
              key,
              id:    modalProduct.id,
              image: getImg(modalProduct.images),
              brand: modalProduct.category,
              name:  modalProduct.name,
              size:  selectedSize,
              label,
              price: currentPrice(),
            },
          ]
    );
    closeModal();
    setTimeout(() => setCartOpen(true), 140);
  };

  const removeFromCart = (key) => setCart((prev) => prev.filter((c) => c.key !== key));

  const openCheckout = () => {
    setCartOpen(false);
    setTimeout(() => setCheckoutOpen(true), 200);
  };

  /* ── Submit order ── */
  const submitOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const fd       = new FormData(e.target);
    const customer = {
      name:     fd.get('name'),
      phone:    fd.get('phone'),
      province: fd.get('province'),
      canton:   fd.get('canton'),
      address:  fd.get('address'),
      notes:    fd.get('notes'),
      payment:  fd.get('payment'),
    };

    let newOrderId = null;

    /* Try BilBildin order creation */
    if (isConfigured) {
      try {
        const res  = await fetch('/api/orders', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ businessId: BUSINESS_ID, customer, items: cart, total }),
        });
        const data = await res.json();
        if (data.orderId) newOrderId = data.orderId;
      } catch {
        /* continue with WhatsApp only */
      }
    }

    /* Build WhatsApp message */
    let msg = `💗 *Nuevo Pedido — El Closet de Wendy* 💗\n\n`;
    if (newOrderId) msg += `📦 *Pedido #${newOrderId.slice(-6).toUpperCase()}*\n\n`;
    msg += `👤 *Cliente:* ${customer.name}\n`;
    msg += `📱 *WhatsApp:* ${customer.phone}\n`;
    msg += `📍 *Provincia:* ${customer.province}${customer.canton ? ` / ${customer.canton}` : ''}\n`;
    msg += `🏠 *Dirección:* ${customer.address}\n`;
    msg += `💳 *Pago:* ${customer.payment}\n`;
    if (customer.notes) msg += `📝 *Notas:* ${customer.notes}\n`;
    msg += `\n*🛍️ Productos:*\n`;
    cart.forEach((c) => {
      msg += `• ${c.brand ? c.brand + ' — ' : ''}${c.name} (${c.label}) — ${fmt(c.price)}\n`;
    });
    msg += `\n💰 *Total: ${fmt(total)}*\n`;
    msg += `\n_¡Gracias por tu compra en El Closet de Wendy! 💕_`;

    window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');

    setCheckoutOpen(false);
    setOrderId(newOrderId);
    setSubmitting(false);
    setTimeout(() => setConfOpen(true), 350);
  };

  const resetStore = () => {
    setCart([]);
    setConfOpen(false);
    setOrderId(null);
    formRef.current?.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ─────────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────────── */
  return (
    <>
      {/* Sparkles */}
      <div id="sparkles" ref={sparklesRef} aria-hidden="true" />

      {/* Cart backdrop */}
      <div
        className={`cart-veil${cartOpen ? ' open' : ''}`}
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />

      {/* ── NAV ── */}
      <nav className={navScrolled ? 'scrolled' : ''} role="navigation" aria-label="Navegación principal">
        <a href="#" className="nav-logo" aria-label="El Closet de Wendy — Inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.jpg" alt="El Closet de Wendy" className="nav-logo-img" />
          <div className="nav-brand">
            El Closet de Wendy
            <small>Moda Premium · CR</small>
          </div>
        </a>
        <button
          className="nav-cart"
          onClick={() => setCartOpen((v) => !v)}
          aria-label={`Carrito — ${cart.length} producto${cart.length !== 1 ? 's' : ''}`}
        >
          <CartIcon />
          <span>Carrito</span>
          {cart.length > 0 && (
            <span className="nav-cart-badge" aria-live="polite">{cart.length}</span>
          )}
        </button>
      </nav>

      {/* ── HERO ── */}
      <section className="hero" aria-label="Bienvenida">
        <div className="hero-bg" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-logo-ring">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="El Closet de Wendy" className="hero-logo-img" />
          </div>
          <p className="hero-eyebrow">Moda Premium · Costa Rica ✦</p>
          <h1 className="hero-title">
            Tu Closet<br />
            <em>de Ensueño</em>
          </h1>
          <p className="hero-sub">Las mejores marcas del mundo, directo a tu puerta</p>
          <p className="hero-brands">
            <span>Alo Yoga</span>
            <span className="hero-brands-dot">·</span>
            <span>Nike</span>
            <span className="hero-brands-dot">·</span>
            <span>Lululemon</span>
            <span className="hero-brands-dot">·</span>
            <span>Coach</span>
            <span className="hero-brands-dot">·</span>
            <span>Louis Vuitton</span>
          </p>
          <button
            className="hero-cta"
            onClick={() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <span>Descubrir Colección</span>
          </button>
        </div>
        <div className="hero-scroll" aria-hidden="true">
          <span>Explorar</span>
          <div className="hero-scroll-line" />
        </div>
      </section>

      {/* ── TRUST BAR ── */}
      <div className="trust-bar" aria-label="Información de servicio">
        {[
          { icon: '🚚', text: 'Envíos a todo Costa Rica' },
          { icon: '✅', text: 'Productos 100% originales' },
          { icon: '💬', text: 'Pedidos por WhatsApp' },
          { icon: '💳', text: 'SINPE / Link de pago' },
        ].map(({ icon, text }) => (
          <div className="trust-item" key={text}>
            <span className="trust-icon" aria-hidden="true">{icon}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* ── PRODUCTS ── */}
      <section className="section-wrap" id="catalogo" aria-label="Catálogo de productos">
        <div className="section-header sf">
          <p className="section-eyebrow">Colección Exclusiva</p>
          <h2 className="section-title">Nuestras Piezas</h2>
          <div className="section-rule" />
        </div>

        {loading ? (
          <div className="loading-grid" aria-label="Cargando productos...">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="skeleton-card" key={i} />
            ))}
          </div>
        ) : (
          <div className="products-grid">
            {products.map((p, i) => (
              <article
                key={p.id}
                className={`product-card sf${p.featured ? ' featured' : ''}`}
                style={{ transitionDelay: `${i * 0.07}s` }}
                onClick={() => openModal(p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openModal(p)}
                aria-label={`Ver ${p.name} — ${fmt(p.price)}`}
              >
                <div className="card-img-wrap">
                  {getImg(p.images) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getImg(p.images)} alt={p.name} className="card-img" loading="lazy" />
                  ) : (
                    <div className="card-img-placeholder" aria-hidden="true">
                      <span className="placeholder-icon">
                        {p.category === 'Alo Yoga' ? '🧘' : p.category === 'Nike' ? '✦' : p.category === 'Lululemon' ? '🌿' : '👗'}
                      </span>
                      <span className="placeholder-brand">{p.category}</span>
                    </div>
                  )}
                  {p.badge && <span className="card-badge">{p.badge}</span>}
                  {p.duo_price && <span className="card-duo-badge">2×{fmt(p.duo_price)}</span>}
                </div>
                <div className="card-body">
                  <p className="card-brand">{p.category}</p>
                  <h3 className="card-name">{p.name}</h3>
                  <p className="card-desc">{p.description}</p>
                  <div className="card-footer">
                    <span className="card-price">{fmt(p.price)}</span>
                    <button className="card-btn" tabIndex={-1} aria-hidden="true">Ver Producto</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ── INSTAGRAM ── */}
      <section className="instagram-section sf" aria-label="Instagram">
        <div className="insta-inner">
          <p className="insta-eyebrow">Síguenos en Instagram</p>
          <h2 className="insta-title">@{config.instagram}</h2>
          <p className="insta-sub">Nuevos drops, looks y tendencias de temporada</p>
          <a
            href={`https://instagram.com/${config.instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="insta-btn"
          >
            <InstaIcon />
            <span>Seguir en Instagram</span>
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.jpg" alt="El Closet de Wendy" className="footer-logo" />
        <p className="footer-tagline">Tu estilo, tus marcas, tu closet</p>
        <div className="footer-rule" />
        <nav className="footer-links" aria-label="Navegación del pie de página">
          <a href="#catalogo">Productos</a>
          <a href={`https://instagram.com/${config.instagram}`} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href={`https://wa.me/${config.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </nav>
        <p className="footer-copy">© 2026 El Closet de Wendy · Todos los derechos reservados</p>
        <p className="footer-powered">Powered by BilBildin</p>
      </footer>

      {/* ════════════════════════════════════════
          PRODUCT MODAL
      ════════════════════════════════════════ */}
      <div
        className={`modal-overlay${modalProduct ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={modalProduct ? `Producto: ${modalProduct.name}` : undefined}
        onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
      >
        {modalProduct && (
          <div className="modal-box">
            <button className="modal-close" onClick={closeModal} aria-label="Cerrar">✕</button>

            {/* Image */}
            <div className="modal-img-wrap">
              {getImg(modalProduct.images) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={getImg(modalProduct.images)} alt={modalProduct.name} className="modal-img" />
              ) : (
                <div className="modal-img-placeholder" aria-hidden="true">
                  <span>👗</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--rose-mid)', fontFamily: 'var(--serif)', fontStyle: 'italic' }}>
                    {modalProduct.category}
                  </span>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="modal-body">
              <p className="modal-brand">{modalProduct.category}</p>
              <h2 className="modal-name">{modalProduct.name}</h2>
              <p className="modal-price-main">
                {fmt(selectedOpt === 'duo' && modalProduct.duo_price
                  ? modalProduct.duo_price
                  : modalProduct.price)}
              </p>
              <p className="modal-desc">{modalProduct.description}</p>

              {/* Size selector */}
              {modalProduct.sizes && modalProduct.sizes.length > 0 && (
                <div className="size-selector">
                  <p className="size-label">Seleccionar Talla</p>
                  <div className="size-opts" role="radiogroup" aria-label="Talla">
                    {modalProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        className={`size-btn${selectedSize === sz ? ' sel' : ''}`}
                        onClick={() => setSelectedSize(sz)}
                        aria-pressed={selectedSize === sz}
                        aria-label={`Talla ${sz}`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Duo option */}
              {modalProduct.duo_price && (
                <div className="opt-selector">
                  <p className="opt-label">Cantidad</p>
                  <div className="opt-opts">
                    <div
                      className={`opt-btn${selectedOpt === 'single' ? ' sel' : ''}`}
                      onClick={() => setSelectedOpt('single')}
                      role="radio"
                      aria-checked={selectedOpt === 'single'}
                      tabIndex={0}
                    >
                      <span className="opt-qty">1 unidad</span>
                      <span className="opt-price">{fmt(modalProduct.price)}</span>
                    </div>
                    <div
                      className={`opt-btn${selectedOpt === 'duo' ? ' sel' : ''}`}
                      onClick={() => setSelectedOpt('duo')}
                      role="radio"
                      aria-checked={selectedOpt === 'duo'}
                      tabIndex={0}
                    >
                      <span className="opt-qty">2 unidades</span>
                      <span className="opt-price">{fmt(modalProduct.duo_price)}</span>
                      <span className="opt-save">
                        Ahorrás {fmt(modalProduct.price * 2 - modalProduct.duo_price)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <button
                className="modal-add-btn"
                onClick={addToCart}
                disabled={modalProduct.sizes?.length > 0 && !selectedSize}
              >
                {modalProduct.sizes?.length > 0 && !selectedSize
                  ? 'Selecciona una talla primero'
                  : 'Añadir al Carrito'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════
          CART SIDEBAR
      ════════════════════════════════════════ */}
      <aside
        className={`cart-bar${cartOpen ? ' open' : ''}`}
        role="complementary"
        aria-label="Carrito de compras"
        aria-hidden={!cartOpen}
      >
        <div className="cart-header">
          <span className="cart-title">Mi Carrito</span>
          <button className="cart-close" onClick={() => setCartOpen(false)} aria-label="Cerrar carrito">✕</button>
        </div>

        <div className="cart-list">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <span aria-hidden="true">💗</span>
              <p>Tu carrito está vacío</p>
            </div>
          ) : (
            cart.map((c) => (
              <div className="cart-item" key={c.key}>
                <div className="cart-item-img">
                  {c.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={c.image} alt={c.name} />
                    : <div className="cart-item-placeholder" aria-hidden="true">👗</div>
                  }
                </div>
                <div>
                  <p className="cart-item-brand">{c.brand}</p>
                  <p className="cart-item-name">{c.name}</p>
                  <p className="cart-item-size">{c.label}</p>
                  <button className="cart-item-remove" onClick={() => removeFromCart(c.key)}>
                    Eliminar
                  </button>
                </div>
                <div className="cart-item-price">{fmt(c.price)}</div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Subtotal</span>
              <span className="cart-total-amount">{fmt(total)}</span>
            </div>
            <p className="cart-note">📦 Envío coordinado al confirmar tu pedido</p>
            <button className="checkout-btn" onClick={openCheckout}>
              Proceder al Pago
            </button>
          </div>
        )}
      </aside>

      {/* ════════════════════════════════════════
          CHECKOUT OVERLAY
      ════════════════════════════════════════ */}
      <div
        className={`checkout-overlay${checkoutOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Finalizar pedido"
        onClick={(e) => { if (e.target === e.currentTarget) setCheckoutOpen(false); }}
      >
        <div className="checkout-box">
          <div className="checkout-header">
            <button className="checkout-close" onClick={() => setCheckoutOpen(false)} aria-label="Cerrar">✕</button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.jpg" alt="El Closet de Wendy" className="checkout-logo" />
            <h2>Finalizar Pedido</h2>
            <p>Completa tus datos para coordinar la entrega</p>
          </div>

          <form className="checkout-form" ref={formRef} onSubmit={submitOrder} noValidate>
            {/* Customer data */}
            <p className="form-section-title">Tus datos</p>
            <div className="form-group">
              <label htmlFor="co-name">Nombre completo *</label>
              <input id="co-name" type="text" name="name" placeholder="Tu nombre completo" required />
            </div>
            <div className="form-group">
              <label htmlFor="co-phone">WhatsApp / Teléfono *</label>
              <input id="co-phone" type="tel" name="phone" placeholder="8888-8888" required />
            </div>

            {/* Delivery */}
            <p className="form-section-title">Dirección de entrega</p>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="co-province">Provincia</label>
                <select id="co-province" name="province" defaultValue="">
                  <option value="">Seleccionar...</option>
                  {PROVINCES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="co-canton">Cantón</label>
                <input id="co-canton" type="text" name="canton" placeholder="Ej. Escazú" />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="co-address">Dirección exacta *</label>
              <textarea
                id="co-address"
                name="address"
                rows={2}
                placeholder="Señas para la entrega..."
                required
                style={{ resize: 'none' }}
              />
            </div>

            {/* Payment */}
            <p className="form-section-title">Método de pago</p>
            <div className="payment-opts" role="radiogroup" aria-label="Método de pago">
              {[
                { value: 'SINPE Móvil',  label: '📱 SINPE Móvil',  desc: 'Te enviamos el número al confirmar' },
                { value: 'Link de pago', label: '🔗 Link de pago', desc: 'Te enviamos un link de pago seguro' },
                { value: 'Efectivo',     label: '💵 Efectivo',     desc: 'Pago al momento de la entrega' },
              ].map((opt, idx) => (
                <label key={opt.value} className="payment-opt">
                  <input type="radio" name="payment" value={opt.value} defaultChecked={idx === 0} />
                  <span className="payment-opt-inner">
                    <span className="payment-opt-label">{opt.label}</span>
                    <span className="payment-opt-desc">{opt.desc}</span>
                  </span>
                </label>
              ))}
            </div>

            <div className="form-group">
              <label htmlFor="co-notes">Notas adicionales</label>
              <input id="co-notes" type="text" name="notes" placeholder="Instrucciones especiales..." />
            </div>

            {/* Order summary */}
            <div className="order-summary">
              <p className="order-summary-title">Resumen del pedido</p>
              {cart.map((c) => (
                <div className="order-summary-item" key={c.key}>
                  <span>{c.name} ({c.label})</span>
                  <span>{fmt(c.price)}</span>
                </div>
              ))}
              <div className="order-summary-total">
                <span>Total</span>
                <span>{fmt(total)}</span>
              </div>
            </div>

            <button type="submit" className="wa-submit-btn" disabled={submitting}>
              {submitting
                ? 'Procesando...'
                : <><WaIcon /><span>Confirmar por WhatsApp</span></>}
            </button>
          </form>
        </div>
      </div>

      {/* ════════════════════════════════════════
          CONFIRMATION SCREEN
      ════════════════════════════════════════ */}
      <div
        className={`conf-overlay${confOpen ? ' open' : ''}`}
        role="alert"
        aria-live="polite"
        aria-label="Pedido confirmado"
      >
        <div className="conf-bloom" aria-hidden="true">💗</div>
        {orderId && (
          <p className="conf-order-id">Pedido #{orderId.slice(-6).toUpperCase()}</p>
        )}
        <h2 className="conf-title">¡Pedido Confirmado!</h2>
        <p className="conf-sub">Tu estilo, tus marcas, tu closet</p>
        <p className="conf-msg">
          Tu pedido fue enviado por WhatsApp. En breve te contactaremos para coordinar todos los detalles de la entrega.
        </p>
        <div className="conf-steps">
          {[
            'Recibirás confirmación por WhatsApp en los próximos minutos',
            'Coordinamos el método de pago y detalles de entrega',
            'Tu pedido llega directo a tu puerta 💗',
          ].map((step, i) => (
            <div className="conf-step" key={i}>
              <span className="conf-step-num">{i + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
        <button className="conf-back-btn" onClick={resetStore}>
          Seguir comprando
        </button>
      </div>
    </>
  );
}
