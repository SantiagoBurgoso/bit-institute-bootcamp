import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import {
  ProductsService,
  Product
} from '../services/products.service';
import { formatPrice } from '../utils/format-price';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a routerLink="/products" class="back">← Back to catalog</a>

    @if (product(); as product) {
      <section class="detail">
        <div class="detail-stage">
          <div class="detail-media">
            @if (product.imageUrl) {
              <img [src]="product.imageUrl" [alt]="product.name">
            } @else {
              <div class="placeholder">SQ</div>
            }
          </div>
        </div>

        <div class="detail-info">
          <span class="chip">{{ product.category }}</span>
          <h1>{{ product.name }}</h1>
          <p class="price">{{ formatPrice(product.price) }}</p>
          <p>{{ product.description }}</p>

          <ul class="specs">
            <li><span>Frame</span><span>Black or white wood</span></li>
            <li><span>Sizes</span><span>13×18 cm / 21×30 cm</span></li>
            <li><span>Delivery</span><span>3 to 5 business days</span></li>
          </ul>
        </div>
      </section>
    }

    @if (error()) {
      <p class="error">{{ error() }}</p>
    }
  `
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ProductsService);

  formatPrice = formatPrice;

  product = signal<Product | null>(null);
  error = signal('');

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error.set('Product ID not found');
      return;
    }

    this.api.getOne(id).subscribe({
      next: (data) => {
        this.product.set(data);
      },
      error: () => {
        this.error.set('Product not found');
      }
    });
  }
}