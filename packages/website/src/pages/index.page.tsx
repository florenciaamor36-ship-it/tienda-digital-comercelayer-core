import type { GetStaticProps, NextPage } from 'next'
import Head from 'next/head'
import { useEffect, useMemo, useState } from 'react'
import styles from './Storefront.module.css'
import productData from '../../data/json/tienda-products.json'
import storeConfig from '../../data/json/tienda-config.json'

type Product = {
  id: string
  name: string
  category: string
  description: string
  price?: number | null
  currency?: string
  image?: string
  icon?: string
  badge?: string
  stock?: string
  featured?: number
}

type CartLine = { id: string; quantity: number }
type Props = { products: Product[]; whatsappPhone: string; storeName: string }

const formatPrice = (product: Product): string => {
  if (product.price === null || product.price === undefined || !Number.isFinite(Number(product.price))) return 'Consultar precio'
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: product.currency || 'ARS',
    maximumFractionDigits: 2
  }).format(Number(product.price))
}

const Storefront: NextPage<Props> = ({ products, whatsappPhone, storeName }) => {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Todos')
  const [sort, setSort] = useState('featured')
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartReady, setCartReady] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)
  const [notice, setNotice] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [customerNote, setCustomerNote] = useState('')

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('clave-store-cart-v1')
      if (saved) {
        const parsed = JSON.parse(saved) as CartLine[]
        if (Array.isArray(parsed)) setCart(parsed.filter(line => typeof line.id === 'string' && Number.isInteger(line.quantity) && line.quantity > 0))
      }
    } catch {
      window.localStorage.removeItem('clave-store-cart-v1')
    }
    setCartReady(true)
  }, [])

  useEffect(() => {
    if (cartReady) window.localStorage.setItem('clave-store-cart-v1', JSON.stringify(cart))
  }, [cart, cartReady])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2200)
    return () => window.clearTimeout(timer)
  }, [notice])

  const categories = useMemo(() => ['Todos', ...Array.from(new Set(products.map(product => product.category).filter(Boolean)))], [products])
  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es-AR')
    const filtered = products.filter(product =>
      (category === 'Todos' || product.category === category) &&
      (!normalized || `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase('es-AR').includes(normalized))
    )
    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER)
      if (sort === 'price-desc') return (b.price ?? -1) - (a.price ?? -1)
      return (b.featured ?? 0) - (a.featured ?? 0)
    })
  }, [products, query, category, sort])

  const cartProducts = useMemo(() => cart.map(line => {
    const product = products.find(item => item.id === line.id)
    return product ? { ...product, quantity: line.quantity } : null
  }).filter((item): item is Product & { quantity: number } => item !== null), [cart, products])
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const addToCart = (id: string) => {
    setCart(current => {
      const found = current.find(line => line.id === id)
      return found ? current.map(line => line.id === id ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { id, quantity: 1 }]
    })
    setNotice('Agregado al carrito')
  }

  const changeQuantity = (id: string, delta: number) => {
    setCart(current => current.map(line => line.id === id ? { ...line, quantity: line.quantity + delta } : line).filter(line => line.quantity > 0))
  }

  const submitWhatsAppOrder = () => {
    if (!customerName.trim() || !postalCode.trim()) {
      setNotice('Completá tu nombre y código postal')
      return
    }
    if (cartProducts.length === 0) {
      setNotice('Agregá al menos un producto')
      return
    }
    const items = cartProducts.map(product => `• ${product.name} x${product.quantity} — ${formatPrice(product)}`).join('\n')
    const message = `Hola, quiero consultar por este pedido de ${storeName}:\n\n${items}\n\nNombre: ${customerName.trim()}\nCódigo postal: ${postalCode.trim()}${customerNote.trim() ? `\nConsulta: ${customerNote.trim()}` : ''}\n\n¿Me confirman disponibilidad, precio final y envío?`
    window.open(`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <Head>
        <title>{storeName} | Tienda online</title>
        <meta name='description' content={`${storeName}: catálogo de productos, búsqueda y pedidos por WhatsApp.`} />
        <meta name='theme-color' content='#ffe600' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
      </Head>
      <div className={styles.site}>
        <header className={styles.topbar}>
          <div className={styles.headerInner}>
            <a href='#inicio' className={styles.brand} aria-label={`${storeName}, inicio`}>
              <span className={styles.logoMark}>LC</span>
              <span className={styles.brandText}>{storeName}<small>Tienda online</small></span>
            </a>
            <label className={styles.search}>
              <span className={styles.srOnly}>Buscar productos</span>
              <input value={query} onChange={event => setQuery(event.target.value)} placeholder='Buscar productos, marcas y más…' />
              <button type='button' aria-label='Buscar'>⌕</button>
            </label>
            <button className={styles.cartButton} onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${cartCount} productos`}>
              <span aria-hidden='true'>🛒</span><span className={styles.cartLabel}>Carrito</span><b>{cartCount}</b>
            </button>
          </div>
        </header>
        <nav className={styles.categoryBar} aria-label='Categorías'>
          <div className={styles.categoryInner}>
            {categories.map(item => <button key={item} className={category === item ? styles.categoryActive : ''} onClick={() => setCategory(item)}>{item === 'Todos' ? 'Categorías' : item}</button>)}
          </div>
        </nav>

        <main id='inicio' className={styles.main}>
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <span className={styles.kicker}>La Clave Argentina · Tienda Digital</span>
              <h1>Encontrá eso que <em>estás buscando</em></h1>
              <p>Explorá el catálogo, elegí tus productos y consultá tu compra en un solo lugar.</p>
              <a className={styles.heroLink} href='#catalogo'>Ver productos <span>→</span></a>
            </div>
            <div className={styles.heroArt} aria-hidden='true'><div className={styles.orbit}>✦</div><div className={styles.heroBox}>🛍️</div><span className={styles.sparkOne}>✧</span><span className={styles.sparkTwo}>✦</span></div>
          </section>

          <div className={styles.noticeBar}><span>✓</span><div><b>Compra simple y segura</b><small>Consultamos disponibilidad, precio final y envío antes de confirmar.</small></div><span className={styles.noticeArrow}>›</span></div>

          <section id='catalogo' className={styles.catalog}>
            <div className={styles.catalogHeading}><div><span className={styles.kicker}>Elegí tu próximo producto</span><h2>Productos destacados</h2></div><label className={styles.sortLabel}>Ordenar por<select value={sort} onChange={event => setSort(event.target.value)}><option value='featured'>Destacados</option><option value='price-asc'>Menor precio</option><option value='price-desc'>Mayor precio</option></select></label></div>
            <div className={styles.filters}>
              {categories.map(item => <button key={item} className={category === item ? styles.filterActive : ''} onClick={() => setCategory(item)}>{item}</button>)}
              <label className={styles.mobileSearch}><span className={styles.srOnly}>Buscar</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder='Buscar en la tienda…' /></label>
            </div>
            {visibleProducts.length > 0 ? <div className={styles.grid}>
              {visibleProducts.map(product => <article key={product.id} className={styles.card}>
                <button className={styles.cardImageButton} onClick={() => setSelected(product)} aria-label={`Ver ${product.name}`}>
                  <div className={styles.productImage}>{product.image ? <img src={product.image} alt={product.name} loading='lazy' /> : <span className={styles.productIcon}>{product.icon || '📦'}</span>}{product.badge && <span className={styles.badge}>{product.badge}</span>}</div>
                </button>
                <div className={styles.cardBody}>
                  <span className={styles.cardCategory}>{product.category}</span>
                  <button className={styles.productTitle} onClick={() => setSelected(product)}>{product.name}</button>
                  <p>{product.description}</p>
                  <div className={styles.priceRow}><strong>{formatPrice(product)}</strong><span>{product.stock || 'Consultar stock'}</span></div>
                  <button className={styles.addButton} onClick={() => addToCart(product.id)}>Agregar al carrito</button>
                </div>
              </article>)}
            </div> : <div className={styles.emptyState}><span>🔎</span><h3>No encontramos productos</h3><p>Probá con otra búsqueda o elegí otra categoría.</p><button onClick={() => { setQuery(''); setCategory('Todos') }}>Ver todo el catálogo</button></div>}
          </section>
          <footer className={styles.footer}><div className={styles.footerBrand}><span className={styles.logoMark}>LC</span><div><b>{storeName}</b><small>Tienda Digital</small></div></div><p>Los precios y la disponibilidad se confirman antes de cerrar cada pedido.</p><span>© {new Date().getFullYear()} {storeName}</span></footer>
        </main>
      </div>

      {cartOpen && <div className={styles.overlay} onMouseDown={event => { if (event.target === event.currentTarget) setCartOpen(false) }}>
        <aside className={styles.drawer} aria-label='Carrito de compras'>
          <div className={styles.drawerHeader}><div><span className={styles.kicker}>Tu selección</span><h2>Carrito <small>({cartCount})</small></h2></div><button className={styles.closeButton} onClick={() => setCartOpen(false)} aria-label='Cerrar carrito'>×</button></div>
          {cartProducts.length === 0 ? <div className={styles.emptyCart}><span>🛒</span><h3>Tu carrito está vacío</h3><p>Sumá productos del catálogo para consultar tu pedido.</p><button onClick={() => setCartOpen(false)}>Seguir mirando</button></div> : <>
            <div className={styles.cartLines}>{cartProducts.map(product => <div key={product.id} className={styles.cartLine}><div className={styles.cartThumb}>{product.image ? <img src={product.image} alt='' /> : <span>{product.icon || '📦'}</span>}</div><div className={styles.cartDescription}><b>{product.name}</b><small>{formatPrice(product)}</small><div className={styles.quantity}><button onClick={() => changeQuantity(product.id, -1)} aria-label={`Quitar una unidad de ${product.name}`}>−</button><span>{product.quantity}</span><button onClick={() => changeQuantity(product.id, 1)} aria-label={`Agregar una unidad de ${product.name}`}>+</button></div></div></div>)}</div>
            <div className={styles.checkout}><p>La compra se confirma por WhatsApp después de revisar precio, stock y envío.</p><label>Tu nombre<input value={customerName} onChange={event => setCustomerName(event.target.value)} placeholder='Nombre y apellido' autoComplete='name' /></label><label>Código postal<input value={postalCode} onChange={event => setPostalCode(event.target.value)} placeholder='Para consultar el envío' autoComplete='postal-code' /></label><label>Consulta (opcional)<textarea value={customerNote} onChange={event => setCustomerNote(event.target.value)} placeholder='Color, modelo u otro detalle' rows={2} /></label><button className={styles.whatsappButton} onClick={submitWhatsAppOrder}>Consultar pedido por WhatsApp <span>↗</span></button><small>No se cobra desde esta página; el pedido todavía no queda pagado.</small></div>
          </>}
        </aside>
      </div>}

      {selected && <div className={styles.overlay} onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null) }}><section className={styles.productModal} aria-label={`Detalle de ${selected.name}`}>
        <button className={styles.closeButton} onClick={() => setSelected(null)} aria-label='Cerrar detalle'>×</button>
        <div className={styles.modalImage}>{selected.image ? <img src={selected.image} alt={selected.name} /> : <span>{selected.icon || '📦'}</span>}</div>
        <span className={styles.cardCategory}>{selected.category}</span><h2>{selected.name}</h2><strong className={styles.modalPrice}>{formatPrice(selected)}</strong><p>{selected.description}</p><small>{selected.stock || 'Disponibilidad a confirmar'}</small><button className={styles.addButton} onClick={() => { addToCart(selected.id); setSelected(null); setCartOpen(true) }}>Agregar al carrito</button>
      </section></div>}
      {notice && <div role='status' className={styles.toast}>{notice}</div>}
    </>
  )
}

export const getStaticProps: GetStaticProps<Props> = async () => ({
  props: {
    products: productData.products as Product[],
    whatsappPhone: storeConfig.whatsappPhone,
    storeName: storeConfig.storeName
  }
})

export default Storefront
