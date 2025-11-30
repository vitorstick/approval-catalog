import { TestBed } from '@angular/core/testing';
import { ScoreService } from './score.service';
import { Category, QualityBand } from '../models/item.model';

describe('ScoreService', () => {
    let service: ScoreService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(ScoreService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should calculate base score correctly (40)', () => {
        const result = service.calculateScore('Short', 'Short desc', null, []);
        // Base 40
        // Title <= 12: 0
        // Desc <= 60: 0
        // Category null: 0
        // Tags 0: 0
        expect(result.score).toBe(40);
        expect(result.band).toBe(QualityBand.Poor);
    });

    it('should add points for long title (+20)', () => {
        const longTitle = 'A very long title indeed'; // > 12 chars
        const result = service.calculateScore(longTitle, 'Short desc', null, []);
        expect(result.score).toBe(60); // 40 + 20
        expect(result.band).toBe(QualityBand.Fair);
    });

    it('should add points for long description (+15)', () => {
        const longDesc = 'This is a very long description that is definitely longer than sixty characters to trigger the bonus points.';
        const result = service.calculateScore('Short', longDesc, null, []);
        expect(result.score).toBe(55); // 40 + 15
        expect(result.band).toBe(QualityBand.Poor);
    });

    it('should add points for category (+10)', () => {
        const result = service.calculateScore('Short', 'Short desc', Category.Tech, []);
        expect(result.score).toBe(50); // 40 + 10
        expect(result.band).toBe(QualityBand.Poor);
    });

    it('should add points for one tag (+10)', () => {
        const result = service.calculateScore('Short', 'Short desc', null, ['tag1']);
        expect(result.score).toBe(50); // 40 + 10
        expect(result.band).toBe(QualityBand.Poor);
    });

    it('should add points for two tags (+15 total)', () => {
        const result = service.calculateScore('Short', 'Short desc', null, ['tag1', 'tag2']);
        expect(result.score).toBe(55); // 40 + 10 + 5
        expect(result.band).toBe(QualityBand.Poor);
    });

    it('should cap score at 100', () => {
        const longTitle = 'A very long title indeed'; // +20
        const longDesc = 'This is a very long description that is definitely longer than sixty characters to trigger the bonus points.'; // +15
        // Base 40 + 20 + 15 + 10 (cat) + 15 (tags) = 100
        const result = service.calculateScore(longTitle, longDesc, Category.Tech, ['tag1', 'tag2']);
        expect(result.score).toBe(100);
        expect(result.band).toBe(QualityBand.Excellent);
    });

    it('should return correct bands', () => {
        // Poor < 60
        expect(service.calculateScore('Short', 'Short', null, []).band).toBe(QualityBand.Poor); // 40

        // Fair >= 60
        // 40 + 20 (title) = 60
        expect(service.calculateScore('Long title > 12 chars', 'Short', null, []).band).toBe(QualityBand.Fair);

        // Good >= 75
        // 40 + 20 (title) + 15 (desc) = 75
        const longDesc = 'This is a very long description that is definitely longer than sixty characters to trigger the bonus points.';
        expect(service.calculateScore('Long title > 12 chars', longDesc, null, []).band).toBe(QualityBand.Good);

        // Excellent >= 90
        // 40 + 20 (title) + 15 (desc) + 10 (cat) + 10 (1 tag) = 95
        expect(service.calculateScore('Long title > 12 chars', longDesc, Category.Tech, ['tag1']).band).toBe(QualityBand.Excellent);
    });
});
