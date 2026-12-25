import { useEffect, useMemo, useState } from 'react';
import { createOrder, getProducts } from './api.js';

const money = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    Number(value) || 0,
  );

const productId = (product) => product.id ?? product.productId ?? product.sku;
const productName = (product) => product.name ?? product.title ?? 'Untitled product';
const productImage = (product) => product.imageUrl ?? product.image ?? product.thumbnail;

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');
  const [orderError, setOrderError] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    try {
      setProducts(await getProducts());
    } catch (requestError) {
      setError(requestError.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const searchable = `${productName(product)} ${product.description ?? ''} ${product.category ?? ''}`;
      return matchesCategory && searchable.toLowerCase().includes(search);
    });
  }, [products, query, category]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([id, quantity]) => {
          const product = products.find((item) => String(productId(item)) === id);
          return product ? { product, quantity } : null;
        })
        .filter(Boolean),
    [cart, products],
  );
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
    0,
  );

  const changeQuantity = (product, delta) => {
    const id = productId(product);
    if (id == null) return;
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + delta;
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    if (!cartItems.length) return;
    setSubmitting(true);
    setOrderError('');
    setOrderMessage('');
    try {
      await createOrder({
        customerName: customer.name,
        email: customer.email,
        items: cartItems.map(({ product, quantity }) => ({
          productId: productId(product),
          quantity,
        })),
      });
      setCart({});
      setOrderMessage('Your order was placed successfully.');
    } catch (requestError) {
      setOrderError(requestError.message || 'Could not place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="announcement">A little more considered. A lot more everyday. <span>✳</span></div>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Common Goods home">common<span>goods</span><b>.</b></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#shop">Shop all</a>
          <a href="#shop">New arrivals</a>
          <a href="#about">Our approach</a>
        </nav>
        <button className="cart-trigger" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${itemCount} items`}>
          <span>Bag</span><span className="cart-count">{itemCount}</span>
        </button>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-mark">✳</span> GOOD THINGS, MADE SIMPLE</p>
            <h1 id="hero-title">Everyday,<br /><em>considered.</em></h1>
            <p className="hero-description">Thoughtful essentials for the everyday. Made to be used, loved, and kept around.</p>
            <a className="button button-dark" href="#shop">Explore the collection <span aria-hidden="true">↗</span></a>
            <div className="hero-note"><span className="tiny-spark">✳</span><span>Better choices, without the fuss.</span></div>
          </div>
          <div className="hero-art" role="img" aria-label="Abstract still life with warm, earthy colors">
            <div className="sun-shape" />
            <div className="arch-shape" />
            <div className="vase vase-back" />
            <div className="vase vase-front"><i /></div>
            <div className="hero-caption"><span>OBJECTS FOR DAILY LIFE</span><span>01 — 04</span></div>
          </div>
          <div className="hero-side-label">MADE FOR THE EVERYDAY</div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE GOOD STUFF</p>
              <h2>Find your <em>everyday.</em></h2>
            </div>
            <p className="section-aside">Fewer, better things.<br />For wherever the day takes you.</p>
          </div>

          <div className="shop-controls">
            <div className="category-list" aria-label="Product categories">
              {categories.map((item) => (
                <button key={item} className={`category-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find something..." aria-label="Search products" />
            </label>
          </div>

          {error && (
            <div className="notice error-notice" role="alert">
              <div><strong>We couldn't reach the product service.</strong><p>{error}</p><small>Check your API URL and make sure the Spring Boot service is running.</small></div>
              <button className="text-button" onClick={loadProducts}>Try again ↗</button>
            </div>
          )}
          {loading ? (
            <div className="loading-state"><span className="loader" /> Gathering the good things...</div>
          ) : !error && filteredProducts.length === 0 ? (
            <div className="empty-state">
              <span className="empty-star">✳</span>
              <h3>{products.length ? 'Nothing found just yet.' : 'Your next favorite thing is on its way.'}</h3>
              <p>{products.length ? 'Try a different search or category.' : 'Products will show up here as soon as the product service has something to share.'}</p>
              {products.length === 0 && <button className="text-button" onClick={loadProducts}>Refresh products ↗</button>}
            </div>
          ) : !error && (
            <div className="product-grid">
              {filteredProducts.map((product, index) => {
                const id = productId(product);
                const image = productImage(product);
                return (
                  <article className="product-card" key={id ?? `${productName(product)}-${index}`}>
                    <div className={`product-image product-tone-${index % 4}`}>
                      {image ? <img src={image} alt={productName(product)} loading="lazy" /> : <div className="product-placeholder"><span>✳</span><small>COMMON GOODS</small></div>}
                      {index === 0 && <span className="product-tag">A GOOD PLACE TO START</span>}
                      <button className="quick-add" onClick={() => changeQuantity(product, 1)} aria-label={`Add ${productName(product)} to bag`}>+</button>
                    </div>
                    <div className="product-info">
                      <div><h3>{productName(product)}</h3><p>{product.category || 'Everyday essential'}</p></div>
                      <span className="product-price">{money(product.price)}</span>
                    </div>
                    {product.description && <p className="product-description">{product.description}</p>}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="values-strip" id="about">
          <p className="eyebrow">A SMALLER, BETTER WAY</p>
          <div><span>✳</span><p>Thoughtfully made</p></div>
          <div><span>↗</span><p>Made to last</p></div>
          <div><span>♡</span><p>Good by design</p></div>
        </section>
      </main>

      <footer className="site-footer"><a className="wordmark" href="#top">common<span>goods</span><b>.</b></a><p>Good things for the everyday.</p><span>© 2026 Common Goods</span></footer>

      {cartOpen && (
        <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
          <aside className="cart-drawer" aria-label="Shopping bag">
            <div className="drawer-heading"><div><p className="eyebrow">YOUR EVERYDAY EDIT</p><h2>Your bag <span>({itemCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Close bag">×</button></div>
            {orderMessage ? (
              <div className="checkout-success"><span>✳</span><h3>That's a good choice.</h3><p>{orderMessage}</p><button className="button button-dark" onClick={() => { setOrderMessage(''); setCartOpen(false); }}>Keep exploring</button></div>
            ) : cartItems.length === 0 ? (
              <div className="cart-empty"><span>✳</span><h3>Your bag is taking a breather.</h3><p>Find something to make the everyday a little better.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Explore the collection</button></div>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map(({ product, quantity }) => (
                    <div className="cart-item" key={productId(product)}>
                      <div className="cart-thumb">{productImage(product) ? <img src={productImage(product)} alt="" /> : <span>✳</span>}</div>
                      <div className="cart-item-copy"><h3>{productName(product)}</h3><p>{money(product.price)}</p><div className="quantity-control"><button onClick={() => changeQuantity(product, -1)} aria-label={`Remove one ${productName(product)}`}>−</button><span>{quantity}</span><button onClick={() => changeQuantity(product, 1)} aria-label={`Add one ${productName(product)}`}>+</button></div></div>
                      <strong>{money((Number(product.price) || 0) * quantity)}</strong>
                    </div>
                  ))}
                </div>
                <form className="checkout-form" onSubmit={submitOrder}>
                  <label>Your name<input required value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} autoComplete="name" /></label>
                  <label>Email address<input required type="email" value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} autoComplete="email" /></label>
                  {orderError && <p className="form-error" role="alert">{orderError}</p>}
                  <div className="subtotal"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                  <p className="shipping-note">Shipping and any applicable taxes are calculated by the order service.</p>
                  <button className="button button-dark checkout-button" type="submit" disabled={submitting}>{submitting ? 'Placing your order...' : 'Place order'} <span>↗</span></button>
                </form>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
