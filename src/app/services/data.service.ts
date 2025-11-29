import { Injectable, signal, effect, inject } from '@angular/core';
import { Item, ItemCreate, Category } from '../models/item.model';
import { ScoreService } from './score.service';

@Injectable({
    providedIn: 'root'
})
export class DataService {
    private scoreService = inject(ScoreService);
    private readonly STORAGE_KEY = 'catalog_items';

    items = signal<Item[]>([]);

    constructor() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.items.set(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to parse stored items', e);
                this.seedData();
            }
        } else {
            this.seedData();
        }

        effect(() => {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items()));
        });
    }

    getItems() {
        return this.items;
    }

    getItem(id: string): Item | undefined {
        return this.items().find(i => i.id === id);
    }

    addItem(data: ItemCreate) {
        const { score, band } = this.scoreService.calculateScore(data.title, data.description, data.category, data.tags);
        const newItem: Item = {
            ...data,
            id: crypto.randomUUID(),
            qualityScore: score,
            qualityBand: band,
            isApproved: false,
            createdAt: Date.now()
        };
        this.items.update(items => [...items, newItem]);
    }

    approveItem(id: string): { success: boolean; message?: string } {
        const item = this.getItem(id);
        if (!item) return { success: false, message: 'Item not found' };

        if (item.qualityScore < 75) {
            return { success: false, message: 'Quality score too low for approval (< 75).' };
        }

        this.items.update(items =>
            items.map(i => i.id === id ? { ...i, isApproved: true } : i)
        );
        return { success: true };
    }

    private seedData() {
        const mocks: ItemCreate[] = [
            {
                title: 'Ergonomic Office Chair',
                description: 'A very comfortable chair for long hours of work. It has lumbar support, adjustable height, and breathable mesh.',
                category: Category.Office,
                tags: ['furniture', 'comfort', 'work']
            },
            {
                title: 'Wireless Gaming Mouse',
                description: 'High precision optical sensor with 20000 DPI and RGB lighting.',
                category: Category.Tech,
                tags: ['gaming', 'wireless']
            },
            {
                title: 'Simple Lamp',
                description: 'Just a lamp.',
                category: Category.Home,
                tags: ['light']
            }
        ];
        mocks.forEach(m => this.addItem(m));
    }
}
