import { useEffect, useMemo, type FormEvent, type MouseEvent } from 'react';
import type { Product } from './types';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { loadProducts, setCategory, setQuery } from './store/productSlice';
import { changeQuantity, clearCart, setCartOpen } from './store/cartSlice';
import { clearOrderMessage, setCustomerName, setEmail, submitOrder } from './store/orderSlice';

const money = (value: number | string | undefined) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);

const productId = (product: Product): string | number | undefined => product.id ?? product.productId ?? product.sku;
const productName = (product: Product): string => product.name ?? product.title ?? 'Untitled product';
const productImage = (product: Product): string | undefined => product.imageUrl ?? product.image ?? product.thumbnail;

function App() {
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.products.items);
  const loading = useAppSelector((state) => state.products.loading);
  const error = useAppSelector((state) => state.products.error);
  const query = useAppSelector((state) => state.products.query);
  const category = useAppSelector((state) => state.products.category);
  const cart = useAppSelector((state) => state.cart.quantities);
  const cartOpen = useAppSelector((state) => state.cart.open);
  const order = useAppSelector((state) => state.order);

  useEffect(() => { void dispatch(loadProducts()); }, [dispatch]);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category).filter((item): item is string => Boolean(item)))],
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

  const cartItems = useMemo(() => Object.entries(cart).map(([id, quantity]) => {
    const product = products.find((item) => String(productId(item)) === id);
    return product ? { product, quantity } : null;
  }).filter((item): item is { product: Product; quantity: number } => item !== null), [cart, products]);
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + (Number(item.product.price) || 0) * item.quantity, 0);

  const changeProductQuantity = (product: Product, delta: number) => {
    const id = productId(product);
    if (id != null) dispatch(changeQuantity({ id, delta }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!cartItems.length) return;
    try {
      await dispatch(submitOrder({
        customerName: order.customerName,
        email: order.email,
        items: cartItems.map(({ product, quantity }) => ({ productId: productId(product)!, quantity })),
      })).unwrap();
      dispatch(clearCart());
    } catch { /* error is handled by the order slice */ }
  };

  const closeOnBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) dispatch(setCartOpen(false));
  };

  return (
    <div className="app-shell">
      <div className="announcement">A little more considered. A lot more everyday. <span>✳</span></div>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Common Goods home">common<span>goods</span><b>.</b></a>
        <nav className="main-nav" aria-label="Main navigation"><a className="active" href="#shop">Shop all</a><a href="#shop">New arrivals</a><a href="#about">Our approach</a></nav>
        <button className="cart-trigger" onClick={() => dispatch(setCartOpen(true))} aria-label={`Open cart, ${itemCount} items`}><span>Bag</span><span className="cart-count">{itemCount}</span></button>
      </header>
      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-mark">✳</span> GOOD THINGS, MADE SIMPLE</p><h1 id="hero-title">Everyday,<br /><em>considered.</em></h1><p className="hero-description">Thoughtful essentials for the everyday. Made to be used, loved, and kept around.</p><a className="button button-dark" href="#shop">Explore the collection <span aria-hidden="true">↗</span></a><div className="hero-note"><span className="tiny-spark">✳</span><span>Better choices, without the fuss.</span></div></div>
          <div className="hero-art" role="img" aria-label="Abstract still life with warm, earthy colors"><div className="sun-shape" /><div className="arch-shape" /><div className="vase vase-back" /><div className="vase vase-front"><i /></div><div className="hero-caption"><span>OBJECTS FOR DAILY LIFE</span><span>01 — 04</span></div></div>
          <div className="hero-side-label">MADE FOR THE EVERYDAY</div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading"><div><p className="eyebrow">THE GOOD STUFF</p><h2>Find your <em>everyday.</em></h2></div><p className="section-aside">Fewer, better things.<br />For wherever the day takes you.</p></div>
          <div className="shop-controls"><div className="category-list" aria-label="Product categories">{categories.map((item) => <button key={item} className={`category-chip ${category === item ? 'selected' : ''}`} onClick={() => dispatch(setCategory(item))}>{item}</button>)}</div><label className="search-box"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => dispatch(setQuery(event.target.value))} placeholder="Find something..." aria-label="Search products" /></label></div>
          {error && <div className="notice error-notice" role="alert"><div><strong>We couldn't reach the product service.</strong><p>{error}</p><small>Check your API URL and make sure the Spring Boot service is running.</small></div><button className="text-button" onClick={() => void dispatch(loadProducts())}>Try again ↗</button></div>}
          {loading ? <div className="loading-state"><span className="loader" /> Gathering the good things...</div> : !error && filteredProducts.length === 0 ? <div className="empty-state"><span className="empty-star">✳</span><h3>{products.length ? 'Nothing found just yet.' : 'Your next favorite thing is on its way.'}</h3><p>{products.length ? 'Try a different search or category.' : 'Products will show up here as soon as the product service has something to share.'}</p>{products.length === 0 && <button className="text-button" onClick={() => void dispatch(loadProducts())}>Refresh products ↗</button>}</div> : !error && (
            <div className="product-grid">{filteredProducts.map((product, index) => { const id = productId(product); const image = productImage(product); return <article className="product-card" key={id ?? `${productName(product)}-${index}`}><div className={`product-image product-tone-${index % 4}`}>{image ? <img src={image} alt={productName(product)} loading="lazy" /> : <div className="product-placeholder"><span>✳</span><small>COMMON GOODS</small></div>}{index === 0 && <span className="product-tag">A GOOD PLACE TO START</span>}<button className="quick-add" onClick={() => changeProductQuantity(product, 1)} aria-label={`Add ${productName(product)} to bag`}>+</button></div><div className="product-info"><div><h3>{productName(product)}</h3><p>{product.category || 'Everyday essential'}</p></div><span className="product-price">{money(product.price)}</span></div>{product.description && <p className="product-description">{product.description}</p>}</article>; })}</div>
          )}
        </section>
        <section className="values-strip" id="about"><p className="eyebrow">A SMALLER, BETTER WAY</p><div><span>✳</span><p>Thoughtfully made</p></div><div><span>↗</span><p>Made to last</p></div><div><span>♡</span><p>Good by design</p></div></section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#top">common<span>goods</span><b>.</b></a><p>Good things for the everyday.</p><span>© 2026 Common Goods</span></footer>

      {cartOpen && <div className="drawer-backdrop" onMouseDown={closeOnBackdrop}><aside className="cart-drawer" aria-label="Shopping bag"><div className="drawer-heading"><div><p className="eyebrow">YOUR EVERYDAY EDIT</p><h2>Your bag <span>({itemCount})</span></h2></div><button className="close-button" onClick={() => dispatch(setCartOpen(false))} aria-label="Close bag">×</button></div>{order.message ? <div className="checkout-success"><span>✳</span><h3>That's a good choice.</h3><p>{order.message}</p><button className="button button-dark" onClick={() => { dispatch(clearOrderMessage()); dispatch(setCartOpen(false)); }}>Keep exploring</button></div> : cartItems.length === 0 ? <div className="cart-empty"><span>✳</span><h3>Your bag is taking a breather.</h3><p>Find something to make the everyday a little better.</p><button className="button button-dark" onClick={() => dispatch(setCartOpen(false))}>Explore the collection</button></div> : <><div className="cart-items">{cartItems.map(({ product, quantity }) => <div className="cart-item" key={productId(product)}><div className="cart-thumb">{productImage(product) ? <img src={productImage(product)} alt="" /> : <span>✳</span>}</div><div className="cart-item-copy"><h3>{productName(product)}</h3><p>{money(product.price)}</p><div className="quantity-control"><button onClick={() => changeProductQuantity(product, -1)} aria-label={`Remove one ${productName(product)}`}>−</button><span>{quantity}</span><button onClick={() => changeProductQuantity(product, 1)} aria-label={`Add one ${productName(product)}`}>+</button></div></div><strong>{money((Number(product.price) || 0) * quantity)}</strong></div>)}</div><form className="checkout-form" onSubmit={submit}><label>Your name<input required value={order.customerName} onChange={(event) => dispatch(setCustomerName(event.target.value))} autoComplete="name" /></label><label>Email address<input required type="email" value={order.email} onChange={(event) => dispatch(setEmail(event.target.value))} autoComplete="email" /></label>{order.error && <p className="form-error" role="alert">{order.error}</p>}<div className="subtotal"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="shipping-note">Shipping and any applicable taxes are calculated by the order service.</p><button className="button button-dark checkout-button" type="submit" disabled={order.submitting}>{order.submitting ? 'Placing your order...' : 'Place order'} <span>↗</span></button></form></>}</aside></div>}
    </div>
  );
}

export default App;

