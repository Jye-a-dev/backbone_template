import { z } from 'zod';

export const ExampleStatusSchema = z.enum(['pending', 'in_progress', 'done']);

export const ExampleItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500),
  status: ExampleStatusSchema,
  createdAt: z.string().min(1),
});

export const ExampleListSchema = z.array(ExampleItemSchema);

export const CreateExampleSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: 'Title must be at least 3 characters' })
    .max(120, { message: 'Title must be at most 120 characters' }),
  description: z
    .string()
    .trim()
    .max(500, { message: 'Description must be at most 500 characters' })
    .default(''),
  status: ExampleStatusSchema.default('pending'),
});
