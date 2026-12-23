export type ExampleStatus = 'pending' | 'in_progress' | 'done';

export type ExampleFilter = 'all' | ExampleStatus;

export interface ExampleItem {
  id: string;
  title: string;
  description: string;
  status: ExampleStatus;
  createdAt: string;
}

export interface CreateExampleInput {
  title: string;
  description: string;
  status?: ExampleStatus;
}
