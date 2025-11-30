export enum Category {
  Tech = 'Tech',
  Home = 'Home',
  Office = 'Office',
  Other = 'Other'
}

export enum QualityBand {
  Poor = 'Poor',
  Fair = 'Fair',
  Good = 'Good',
  Excellent = 'Excellent'
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: Category;
  tags: string[];
  qualityScore: number;
  qualityBand: QualityBand;
  isApproved: boolean;
  createdAt: number;
}

export type ItemCreate = Omit<Item, 'id' | 'qualityScore' | 'qualityBand' | 'isApproved' | 'createdAt'>;
export type ItemUpdate = Partial<ItemCreate>;
