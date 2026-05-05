// src/validation/subjectSchema.js
import { z } from 'zod';

const nameField = z
    .string()
    .trim()
    .min(2, 'Subject name must be at least 2 characters')
    .max(100, 'Subject name must be at most 100 characters');

const descriptionField = z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters');

export const createSubjectSchema = z.object({
    name:        nameField,
    description: descriptionField.optional().or(z.literal('')),
});

export const updateSubjectSchema = z.object({
    name:        nameField,
    description: descriptionField.optional().or(z.literal('')),
    isActive:    z.boolean(),
});
