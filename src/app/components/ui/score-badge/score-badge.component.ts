import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QualityBand } from '../../../models/item.model';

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
  band = input.required<QualityBand>();

  color = computed(() => {
    switch (this.band()) {
      case QualityBand.Excellent: return 'var(--color-band-excellent)';
      case QualityBand.Good: return 'var(--color-band-good)';
      case QualityBand.Fair: return 'var(--color-band-fair)';
      case QualityBand.Poor: return 'var(--color-band-poor)';
      default: return 'var(--color-text-muted)';
    }
  });
}
