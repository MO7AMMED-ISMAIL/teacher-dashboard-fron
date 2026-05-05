// src/validation/teacherSubjectSchema.js
import { z } from 'zod';

export const createTeacherSubjectSchema = z.object({
    teacher: z.string().trim().min(1, 'Teacher is required'),
    subject: z.string().trim().min(1, 'Subject is required'),
});

export const updateTeacherSubjectSchema = z.object({
    isActive: z.boolean({ required_error: 'isActive is required' }),
});
