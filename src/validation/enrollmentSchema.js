// src/validation/enrollmentSchema.js
import { z } from 'zod';

export const createEnrollmentSchema = z.object({
    student:        z.string().trim().min(1, 'Student is required'),
    teacherSubject: z.string().trim().min(1, 'TeacherSubject is required'),
});
