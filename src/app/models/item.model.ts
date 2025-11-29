export enum Category {
  Tech = 'Tech',
  Home = 'Home',
  Office = 'Office',
  Other = 'Other'
}

export interface Item {
  id: string;
  title: string;
  description: string;
  category: Category;
  tags: string[];
  qualityScore: number;
  qualityBand: string;
  isApproved: boolean;
  createdAt: number;
}

export type ItemCreate = Omit<Item, 'id' | 'qualityScore' | 'qualityBand' | 'isApproved' | 'createdAt'>;
export type ItemUpdate = Partial<ItemCreate>;
