export interface Product {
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
  [key: string]: unknown;
}

export interface OrderItem {
  productId: string | number;
  quantity: number;
}

export interface CreateOrderRequest {
  customerName: string;
  email: string;
  items: OrderItem[];
}

