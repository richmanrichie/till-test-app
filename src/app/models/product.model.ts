export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  barcode?: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}
