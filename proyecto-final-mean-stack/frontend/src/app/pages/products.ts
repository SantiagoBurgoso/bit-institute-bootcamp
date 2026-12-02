import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../services/auth.service';
import {
  ProductsService,
  Product
} from '../services/products.service';
import { formatPrice } from '../utils/format-price';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="hero">
      <span class="eyebrow">Music art prints</span>
      <h1>Your music <span>on your wall</span></h1>
      <p>Framed prints of your favorite albums and artists. Open any piece to see the details.</p>
    </section>

    @if (auth.isLoggedIn()) {
      <section class="editor panel">
        <div class="editor-header">
          <h2>{{ editingId ? 'Edit print' : 'Add a new print' }}</h2>
          @if (editingId) {
            <span class="count">Editing an existing item</span>
          }
        </div>

        <form class="form-grid" (ngSubmit)="save()">
          <label>
            Name
            <input
              name="name"
              [(ngModel)]="form.name"
              placeholder="Album or artist name"
              required
            >
          </label>

          <label>
            Category
            <input
              name="category"
              [(ngModel)]="form.category"
              placeholder="Album / Artist"
              required
            >
          </label>

          <label>
            Price (COP)
            <input
              name="price"
              [(ngModel)]="form.price"
              type="number"
              min="0"
              placeholder="39000"
              required
            >
          </label>

          <label>
            Image URL
            <input
              name="imageUrl"
              [(ngModel)]="form.imageUrl"
              placeholder="https://... (optional)"
            >
          </label>

          <label class="full">
            Description
            <textarea
              name="description"
              [(ngModel)]="form.description"
              placeholder="Tell fans what makes this print special"
              required
            ></textarea>
          </label>

          <div class="actions full">
            <button type="submit" [disabled]="saving">
              {{ saving ? 'Saving...' : (editingId ? 'Update print' : 'Create print') }}
            </button>

            <button
              type="button"
              class="secondary"
              (click)="reset()"
            >
              Clear
            </button>
          </div>
        </form>

        @if (error) {
          <p class="error">{{ error }}</p>
        }

        @if (message) {
          <p class="success">{{ message }}</p>
        }
      </section>
    } @else if (error) {
      <p class="error">{{ error }}</p>
    }

    <div class="section-head">
      <div>
        <span class="num">01</span>
        <h2>All prints</h2>
      </div>
      <span class="count">{{ products.length }} prints</span>
    </div>

    <section class="grid">
      @for (p of products; track p._id) {
        <article class="card">
          <a class="card-media" [routerLink]="['/products', p._id]">
            <span class="chip">{{ p.category }}</span>
            @if (p.imageUrl) {
              <img [src]="p.imageUrl" [alt]="p.name">
            } @else {
              <div class="placeholder">SQ</div>
            }
          </a>

          <div class="card-body">
            <h3>{{ p.name }}</h3>
            <p class="price">{{ formatPrice(p.price) }}</p>

            <a class="link" [routerLink]="['/products', p._id]">
              View details →
            </a>

            @if (auth.isLoggedIn()) {
              <div class="actions">
                <button
                  type="button"
                  class="secondary"
                  (click)="edit(p)"
                >
                  Edit
                </button>

                <button
                  type="button"
                  class="danger"
                  (click)="remove(p._id)"
                >
                  Delete
                </button>
              </div>
            }
          </div>
        </article>
      } @empty {
        <p class="empty">No prints yet. Sign in to add the first one.</p>
      }
    </section>
  `
})
export class Products implements OnInit {
  private api = inject(ProductsService);
  auth = inject(AuthService);

  formatPrice = formatPrice;

  products: Product[] = [];
  error = '';
  message = '';
  editingId: string | null = null;
  saving = false;

  form: Product = this.emptyProduct();

  ngOnInit() {
    this.load();
  }

  emptyProduct(): Product {
    return {
      name: '',
      description: '',
      price: 0,
      category: '',
      imageUrl: ''
    };
  }

  load() {
    this.api.getAll().subscribe({
      next: (data) => {
        this.products = data;
      },
      error: () => {
        this.error = 'Unable to load products';
      }
    });
  }

  save() {
    this.error = '';
    this.message = '';
    this.saving = true;

    const request = this.editingId
      ? this.api.update(this.editingId, this.form)
      : this.api.create(this.form);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.message = 'Print saved successfully';
        this.reset();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.error =
          err.error?.message ||
          err.error?.errors?.[0]?.msg ||
          (err.status === 0
            ? 'Cannot reach the server. Is the backend running?'
            : 'Unable to save print');
      }
    });
  }

  edit(product: Product) {
    this.editingId = product._id || null;
    this.form = { ...product };

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(id?: string) {
    if (!id) return;

    if (!confirm('Delete this product?')) return;

    this.api.delete(id).subscribe({
      next: () => {
        this.message = 'Product deleted successfully';
        this.load();
      },
      error: () => {
        this.error = 'Unable to delete product';
      }
    });
  }

  reset() {
    this.editingId = null;
    this.form = this.emptyProduct();
  }
}