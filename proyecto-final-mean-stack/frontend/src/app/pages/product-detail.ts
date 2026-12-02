import { Component, inject, OnInit } from '@angular/core';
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
    <a routerLink="/products" class="back">← Back to products</a>

    @if (product) {
      <section class="detail">
        <div class="detail-media">
          @if (product.imageUrl) {
            <img [src]="product.imageUrl" [alt]="product.name">
          } @else {
            <div class="placeholder">ART</div>
          }
        </div>

        <div class="detail-info">
          <span class="chip">{{ product.category }}</span>
          <h1>{{ product.name }}</h1>
          <p class="price">{{ formatPrice(product.price) }}</p>
          <p>{{ product.description }}</p>
        </div>
      </section>
    }

    @if (error) {
      <p class="error">{{ error }}</p>
    }
  `
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ProductsService);

  formatPrice = formatPrice;

  product: Product | null = null;
  error = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'Product ID not found';
      return;
    }

    this.api.getOne(id).subscribe({
      next: (data) => {
        this.product = data;
      },
      error: () => {
        this.error = 'Product not found';
      }
    });
  }
}