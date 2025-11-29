import { Injectable } from '@angular/core';
import { Category } from '../models/item.model';

export interface ScoreResult {
    score: number;
    band: string;
}

@Injectable({
    providedIn: 'root'
})
export class ScoreService {
    calculateScore(title: string, description: string, category: Category | null, tags: string[]): ScoreResult {
        let score = 40;

        if (title && title.length > 12) score += 20;
        if (description && description.length > 60) score += 15;
        if (category) score += 10;
        if (tags && tags.length >= 1) score += 10;
        if (tags && tags.length >= 2) score += 5;

        // Cap at 100
        score = Math.min(score, 100);

        let band = 'Poor';
        if (score >= 90) band = 'Excellent';
        else if (score >= 75) band = 'Good';
        else if (score >= 60) band = 'Fair';

        return { score, band };
    }
}
