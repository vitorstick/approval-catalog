import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Category } from '../../models/item.model';
import { ScoreBadgeComponent } from '../ui/score-badge/score-badge.component';

@Component({
  selector: 'app-item-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ScoreBadgeComponent],
  template: `
    <div class="container">
      <header class="header">
        <div class="title-group">
          <h1>Catalog</h1>
          @if (adminMode()) {
            <span class="admin-badge">Admin Mode</span>
          }
        </div>
        <div class="controls">
          <a routerLink="/create" class="btn">Add Item</a>
          <input
            type="text"
            placeholder="Search items..."
            class="input search"
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
          />
          <select
            class="input filter"
            [ngModel]="selectedCategory()"
            (ngModelChange)="selectedCategory.set($event)"
          >
            <option [ngValue]="null">All Categories</option>
            @for (cat of categories; track cat) {
              <option [ngValue]="cat">{{ cat }}</option>
            }
          </select>
        </div>
      </header>

      <div class="grid">
        @for (item of filteredItems(); track item.id) {
          <a [routerLink]="['/items', item.id]" class="card item-card">
            <div class="card-header">
              <h3>{{ item.title }}</h3>
              <app-score-badge [score]="item.qualityScore" [band]="item.qualityBand" />
            </div>
            <p class="desc">{{ item.description }}</p>
            <div class="meta">
              <span class="category">{{ item.category }}</span>
              @if (item.isApproved) {
                <span class="approved">✓ Approved</span>
              }
            </div>
          </a>
        }
      </div>
      
      @if (filteredItems().length === 0) {
        <div class="empty">
          No items found.
        </div>
      }
    </div>
  `,
  styles: [`
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-xl);
      flex-wrap: wrap;
      gap: var(--space-md);
    }
    .title-group { display: flex; align-items: center; gap: var(--space-md); }
    .admin-badge { 
      background: var(--color-primary); 
      color: white; 
      padding: 2px 8px; 
      border-radius: 4px; 
      font-size: 0.75rem; 
      text-transform: uppercase; 
      letter-spacing: 1px;
    }
    .controls {
      display: flex;
      gap: var(--space-md);
    }
    .search { width: 250px; }
    .filter { width: 150px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-lg);
    }
    .item-card {
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: var(--space-sm);
    }
    .card-header h3 { margin: 0; font-size: 1.25rem; }
    .desc {
      color: var(--color-text-muted);
      flex-grow: 1;
      margin-bottom: var(--space-md);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.875rem;
    }
    .category {
      background: rgba(255,255,255,0.1);
      padding: 2px 8px;
      border-radius: 4px;
    }
    .approved {
      color: var(--color-band-good);
      font-weight: bold;
    }
    .empty {
      text-align: center;
      padding: var(--space-xl);
      color: var(--color-text-muted);
    }
  `]
})
export class ItemListComponent {
  private dataService = inject(DataService);
  private route = inject(ActivatedRoute);

  searchQuery = signal('');
  selectedCategory = signal<Category | null>(null);
  adminMode = signal(false);

  categories = Object.values(Category);

  items = this.dataService.getItems();

  constructor() {
    this.route.data.subscribe(data => {
      this.adminMode.set(!!data['adminMode']);
    });
  }

  filteredItems = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const category = this.selectedCategory();

    return this.items()
      .filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query);
        const matchesCategory = category ? item.category === category : true;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => b.qualityScore - a.qualityScore);
  });
}
