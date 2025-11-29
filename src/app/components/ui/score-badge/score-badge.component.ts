import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-score-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="badge" [style.background-color]="color()">
      <span class="score">{{ score() }}</span>
      <span class="band">{{ band() }}</span>
    </div>
  `,
  styleUrl: './score-badge.component.scss'
})
export class ScoreBadgeComponent {
  score = input.required<number>();
  band = input.required<string>();

  color = computed(() => {
    switch (this.band()) {
      case 'Excellent': return 'var(--color-band-excellent)';
      case 'Good': return 'var(--color-band-good)';
      case 'Fair': return 'var(--color-band-fair)';
      case 'Poor': return 'var(--color-band-poor)';
      default: return 'var(--color-text-muted)';
    }
  });
}
