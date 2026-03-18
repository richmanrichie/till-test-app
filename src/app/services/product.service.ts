import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private products: Product[] = [
    // Beverages
    { id: 'bev-001', name: 'Milo 400g', price: 5, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?w=200&h=200&fit=crop' },
    { id: 'bev-002', name: 'Peak Milk 400g', price: 4, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=200&h=200&fit=crop' },
    { id: 'bev-003', name: 'Coca-Cola 50cl', price: 2, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=200&h=200&fit=crop' },
    { id: 'bev-004', name: 'Fanta Orange 50cl', price: 2, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?w=200&h=200&fit=crop' },
    { id: 'bev-005', name: 'Sprite 50cl', price: 2, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1625772299848-391b6a87d7b3?w=200&h=200&fit=crop' },
    { id: 'bev-006', name: 'Maltina 33cl', price: 2, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=200&h=200&fit=crop' },
    { id: 'bev-007', name: 'Hollandia Yoghurt', price: 3, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&h=200&fit=crop' },
    { id: 'bev-008', name: 'Eva Water 75cl', price: 1, category: 'Beverages', inStock: true, image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=200&h=200&fit=crop' },

    // Snacks
    { id: 'snk-001', name: 'Gala Sausage Roll', price: 2, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1619221882220-947b3d3c8861?w=200&h=200&fit=crop' },
    { id: 'snk-002', name: 'Chin Chin 100g', price: 2, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=200&h=200&fit=crop' },
    { id: 'snk-003', name: 'Puff Puff (6pcs)', price: 3, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&h=200&fit=crop' },
    { id: 'snk-004', name: 'Plantain Chips', price: 2, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200&h=200&fit=crop' },
    { id: 'snk-005', name: 'Digestive Biscuit', price: 3, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=200&h=200&fit=crop' },
    { id: 'snk-006', name: 'Cabin Biscuit', price: 1, category: 'Snacks', inStock: true, image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=200&h=200&fit=crop' },
    { id: 'snk-007', name: 'Groundnut (Roasted)', price: 2, category: 'Snacks', inStock: false, image: 'https://images.unsplash.com/photo-1567892320421-1c657571ea4a?w=200&h=200&fit=crop' },

    // Groceries
    { id: 'grc-001', name: 'Golden Penny Semovita 1kg', price: 4, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200&h=200&fit=crop' },
    { id: 'grc-002', name: 'Indomie Noodles (40g x 5)', price: 3, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=200&h=200&fit=crop' },
    { id: 'grc-003', name: 'Golden Penny Spaghetti 500g', price: 3, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=200&h=200&fit=crop' },
    { id: 'grc-004', name: 'Dangote Sugar 1kg', price: 4, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=200&h=200&fit=crop' },
    { id: 'grc-005', name: 'Kings Vegetable Oil 75cl', price: 5, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200&h=200&fit=crop' },
    { id: 'grc-006', name: 'Maggi Cubes (x10)', price: 1, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=200&h=200&fit=crop' },
    { id: 'grc-007', name: 'Tomato Paste (Tin)', price: 2, category: 'Groceries', inStock: true, image: 'https://images.unsplash.com/photo-1546470427-227c7369a9b5?w=200&h=200&fit=crop' },

    // Bakery
    { id: 'bak-001', name: 'Agege Bread', price: 3, category: 'Bakery', inStock: true, image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=200&h=200&fit=crop' },
    { id: 'bak-002', name: 'Butter Bread Sliced', price: 4, category: 'Bakery', inStock: true, image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=200&h=200&fit=crop' },
    { id: 'bak-003', name: 'Meat Pie', price: 3, category: 'Bakery', inStock: true, image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=200&h=200&fit=crop' },
    { id: 'bak-004', name: 'Doughnut (3pcs)', price: 3, category: 'Bakery', inStock: true, image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=200&h=200&fit=crop' },
    { id: 'bak-005', name: 'Egg Roll', price: 2, category: 'Bakery', inStock: true, image: 'https://images.unsplash.com/photo-1619221882220-947b3d3c8861?w=200&h=200&fit=crop' },

    // Fresh Produce
    { id: 'prd-001', name: 'Plantain (Bunch)', price: 5, category: 'Produce', inStock: true, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop' },
    { id: 'prd-002', name: 'Tomatoes (Basket)', price: 5, category: 'Produce', inStock: true, image: 'https://images.unsplash.com/photo-1546470427-227c7369a9b5?w=200&h=200&fit=crop' },
    { id: 'prd-003', name: 'Pepper (Fresh)', price: 2, category: 'Produce', inStock: true, image: 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=200&h=200&fit=crop' },
    { id: 'prd-004', name: 'Onions (kg)', price: 3, category: 'Produce', inStock: true, image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=200&h=200&fit=crop' },
    { id: 'prd-005', name: 'Eggs (Crate of 30)', price: 5, category: 'Produce', inStock: true, image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&h=200&fit=crop' },

    // Ready Food
    { id: 'rdy-001', name: 'Jollof Rice & Chicken', price: 5, category: 'Ready Food', inStock: true, image: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=200&h=200&fit=crop' },
    { id: 'rdy-002', name: 'Fried Rice & Turkey', price: 5, category: 'Ready Food', inStock: true, image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200&h=200&fit=crop' },
    { id: 'rdy-003', name: 'Beans & Plantain', price: 4, category: 'Ready Food', inStock: true, image: 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=200&h=200&fit=crop' },
    { id: 'rdy-004', name: 'Pounded Yam & Egusi', price: 5, category: 'Ready Food', inStock: true, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=200&h=200&fit=crop' },
    { id: 'rdy-005', name: 'Suya (Beef)', price: 4, category: 'Ready Food', inStock: true, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=200&h=200&fit=crop' },
  ];

  private productsSubject = new BehaviorSubject<Product[]>(this.products);
  private categoriesSubject = new BehaviorSubject<string[]>(this.getUniqueCategories());

  getProducts(): Observable<Product[]> {
    return this.productsSubject.asObservable();
  }

  getCategories(): Observable<string[]> {
    return this.categoriesSubject.asObservable();
  }

  getProductById(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  getProductsByCategory(category: string): Product[] {
    if (category === 'All') {
      return this.products;
    }
    return this.products.filter(p => p.category === category);
  }

  searchProducts(query: string): Product[] {
    const lowerQuery = query.toLowerCase();
    return this.products.filter(p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
    );
  }

  private getUniqueCategories(): string[] {
    return ['All', ...new Set(this.products.map(p => p.category))];
  }
}
