import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { ScoreBadgeComponent } from '../ui/score-badge/score-badge.component';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ScoreBadgeComponent],
  template: `
    @if (item(); as i) {
    <div class="container">
      <a routerLink="/" class="back-link">← Back to Catalog</a>
      
      <div class="card detail-card">
        <header class="detail-header">
          <div>
            <h1>{{ i.title }}</h1>
            <div class="meta">
              <span class="category">{{ i.category }}</span>
              <span class="date">Added {{ i.createdAt | date }}</span>
            </div>
          </div>
          <app-score-badge [score]="i.qualityScore" [band]="i.qualityBand" />
        </header>

        <div class="content">
          <section class="main-info">
            <h2>Description</h2>
            <p>{{ i.description }}</p>
            
            @if (i.tags.length) {
              <div class="tags">
                @for (tag of i.tags; track tag) {
                  <span class="tag">#{{ tag }}</span>
                }
              </div>
            }
          </section>

          <aside class="sidebar">
            <div class="status-box" [class.approved]="i.isApproved">
              <h3>Status</h3>
              @if (i.isApproved) {
                <p>
                  <span class="check">✓</span> Approved
                </p>
              }
              @if (!i.isApproved) {
                <p>Pending Approval</p>
              }
              
              <div class="actions">
                @if (!i.isApproved) {
                  <button 
                    class="btn approve-btn" 
                    (click)="approve()"
                    [disabled]="i.qualityScore < 75"
                    [title]="i.qualityScore < 75 ? 'Score must be at least 75' : 'Approve Item'"
                  >
                    Approve Item
                  </button>
                }
                @if (!i.isApproved && i.qualityScore < 75) {
                  <p class="hint">
                    Quality score is too low (< 75). Improve the title, description, or add tags.
                  </p>
                }
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
    } @else {
      <div class="container error">
        <h2>Item not found</h2>
        <a routerLink="/">Return home</a>
      </div>
    }
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: var(--space-lg);
      color: var(--color-text-muted);
      text-decoration: none;
    }
    .back-link:hover { color: var(--color-primary); }
    
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      border-bottom: 1px solid var(--color-border);
      padding-bottom: var(--space-lg);
      margin-bottom: var(--space-lg);
    }
    .detail-header h1 { margin: 0 0 var(--space-sm) 0; }
    
    .meta { display: flex; gap: var(--space-md); color: var(--color-text-muted); font-size: 0.875rem; }
    .category { background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 4px; }
    
    .content {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: var(--space-xl);
    }
    
    .tags { display: flex; gap: var(--space-sm); margin-top: var(--space-lg); }
    .tag { color: var(--color-primary); background: rgba(139, 92, 246, 0.1); padding: 4px 8px; border-radius: 4px; font-size: 0.875rem; }
    
    .status-box {
      background: rgba(255,255,255,0.03);
      padding: var(--space-lg);
      border-radius: var(--radius-md);
      border: 1px solid var(--color-border);
    }
    .status-box.approved { border-color: var(--color-band-good); background: rgba(16, 185, 129, 0.05); }
    .check { color: var(--color-band-good); font-weight: bold; }
    
    .approve-btn { width: 100%; margin-top: var(--space-md); }
    .hint { font-size: 0.875rem; color: var(--color-band-poor); margin-top: var(--space-sm); }
    
    @media (max-width: 768px) {
      .content { grid-template-columns: 1fr; }
    }
  `]
})
export class ItemDetailComponent {
  private route = inject(ActivatedRoute);
  private dataService = inject(DataService);

  // Get ID from route params
  private itemId = signal<string | null>(null);

  constructor() {
    this.route.paramMap.subscribe(params => {
      this.itemId.set(params.get('id'));
    });
  }

  item = computed(() => {
    const id = this.itemId();
    return id ? this.dataService.getItem(id) : null;
  });

  approve() {
    const id = this.itemId();
    if (id) {
      this.dataService.approveItem(id);
    }
  }
}
