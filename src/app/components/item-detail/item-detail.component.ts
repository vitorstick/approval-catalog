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
  styleUrl: './item-detail.component.scss'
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
