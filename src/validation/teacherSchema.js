// src/validation/teacherSchema.js
import { z } from 'zod';

// ── Reusable field schemas ────────────────────────────────────────────────────
const nameField = z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(60, 'Name must be at most 60 characters');

const emailField = z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email');

const subjectField = z
    .string()
    .trim()
    .min(2, 'Subject is required')
    .max(60, 'Subject must be at most 60 characters');

// Phone is optional — empty string is accepted
const phoneField = z.string().trim();

// Required password (create flow)
const passwordRequired = z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/\d/, 'Password must contain at least one number');

// Optional password (update flow) — empty string keeps the existing password
const passwordOptional = z.string().refine(
    (v) => v === '' || (v.length >= 6 && /\d/.test(v)),
    { message: 'Password must be at least 6 chars and contain a number' }
);

// ── Schemas used by the component ─────────────────────────────────────────────
export const createTeacherSchema = z.object({
    name:             nameField,
    email:            emailField,
    password:         passwordRequired,
    subject:          subjectField,
    phone:            phoneField,
    assignedSubjects: z.array(z.string()).optional(),
});

export const updateTeacherSchema = z.object({
    name:             nameField,
    email:            emailField,
    password:         passwordOptional,
    subject:          subjectField,
    phone:            phoneField,
    isActive:         z.boolean(),
    assignedSubjects: z.array(z.string()).optional(),
});
