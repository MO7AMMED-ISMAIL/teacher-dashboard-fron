// src/validation/studentSchema.js
import { z } from 'zod';

const fullNameField = z
    .string()
    .trim()
    .min(2, 'الاسم يجب أن يكون حرفين على الأقل')
    .max(100, 'الاسم يجب أن لا يتجاوز 100 حرف');

const addressField = z
    .string()
    .trim()
    .max(200, 'العنوان يجب أن لا يتجاوز 200 حرف');

const phoneField = z.string().trim();

const notesField = z
    .string()
    .trim()
    .max(500, 'الملاحظات يجب أن لا تتجاوز 500 حرف');

export const createStudentSchema = z.object({
    fullName:    fullNameField,
    address:     addressField.optional().or(z.literal('')),
    phone:       phoneField.optional().or(z.literal('')),
    parentPhone: phoneField.optional().or(z.literal('')),
    notes:       notesField.optional().or(z.literal('')),
});

export const updateStudentSchema = z.object({
    fullName:    fullNameField,
    address:     addressField.optional().or(z.literal('')),
    phone:       phoneField.optional().or(z.literal('')),
    parentPhone: phoneField.optional().or(z.literal('')),
    notes:       notesField.optional().or(z.literal('')),
    isActive:    z.boolean(),
});
