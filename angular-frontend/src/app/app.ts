import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Product {
  id?: string | number;
  productId?: string | number;
  sku?: string | number;
  name?: string;
  title?: string;
  description?: string;
  category?: string;
  price?: number | string;
  imageUrl?: string;
  image?: string;
  thumbnail?: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
 // styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);

  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly query = signal('');
  readonly category = signal('All');
  readonly cart = signal<Record<string, number>>({});
  readonly cartOpen = signal(false);
  readonly customerName = signal('');
  readonly email = signal('');
  readonly submitting = signal(false);
  readonly orderMessage = signal('');
  readonly orderError = signal('');

  readonly categories = computed(() => {
    const categories = this.products().map((product) => product.category).filter((value): value is string => Boolean(value));
    return ['All', ...new Set(categories)];
  });

  readonly filteredProducts = computed(() => {
    const search = this.query().trim().toLowerCase();
    return this.products().filter((product) => {
      const matchesCategory = this.category() === 'All' || product.category === this.category();
      const searchable = `${this.productName(product)} ${product.description ?? ''} ${product.category ?? ''}`;
      return matchesCategory && searchable.toLowerCase().includes(search);
    });
  });

  readonly cartItems = computed(() => Object.entries(this.cart()).map(([id, quantity]) => {
    const product = this.products().find((item) => String(this.productId(item)) === id);
    return product ? { product, quantity } : null;
  }).filter((item): item is { product: Product; quantity: number } => item !== null));

  readonly itemCount = computed(() => Object.values(this.cart()).reduce((sum, quantity) => sum + quantity, 0));
  readonly subtotal = computed(() => this.cartItems().reduce((sum, item) => sum + (Number(item.product.price) || 0) * item.quantity, 0));

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<unknown>('/api/products').subscribe({
      next: (payload) => {
        let products: Product[] = [];
        if (Array.isArray(payload)) products = payload;
        else if (payload && typeof payload === 'object') {
          for (const key of ['products', 'content', 'data', 'items']) {
            const value = (payload as Record<string, unknown>)[key];
            if (Array.isArray(value)) { products = value as Product[]; break; }
          }
        }
        this.products.set(products);
        this.loading.set(false);
      },
      error: (requestError: { message?: string }) => {
        this.error.set(requestError.message || 'Could not load products.');
        this.loading.set(false);
      },
    });
  }

  money(value: number | string | undefined): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
  }

  lineTotal(price: number | string | undefined, quantity: number): string {
    return this.money((Number(price) || 0) * quantity);
  }

  productId(product: Product): string | number | undefined {
    return product.id ?? product.productId ?? product.sku;
  }

  productName(product: Product): string {
    return product.name ?? product.title ?? 'Untitled product';
  }

  productImage(product: Product): string | undefined {
    return product.imageUrl ?? product.image ?? product.thumbnail;
  }

  changeQuantity(product: Product, delta: number): void {
    const id = this.productId(product);
    if (id == null) return;
    const next = { ...this.cart() };
    const quantity = (next[String(id)] || 0) + delta;
    if (quantity > 0) next[String(id)] = quantity;
    else delete next[String(id)];
    this.cart.set(next);
  }

  closeOnBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.cartOpen.set(false);
  }

  placeOrder(event: SubmitEvent): void {
    event.preventDefault();
    if (!this.cartItems().length) return;
    this.submitting.set(true);
    this.orderError.set('');
    this.orderMessage.set('');
    this.http.post('/api/orders', {
      customerName: this.customerName(),
      email: this.email(),
      items: this.cartItems().map(({ product, quantity }) => ({ productId: this.productId(product), quantity })),
    }).subscribe({
      next: () => {
        this.cart.set({});
        this.submitting.set(false);
        this.orderMessage.set('Your order was placed successfully.');
      },
      error: (requestError: { message?: string }) => {
        this.submitting.set(false);
        this.orderError.set(requestError.message || 'Could not place your order.');
      },
    });
  }

  keepExploring(): void {
    this.orderMessage.set('');
    this.cartOpen.set(false);
  }
}
