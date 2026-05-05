// src/validation/authSchema.js
import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'البريد الإلكتروني مطلوب')
        .email('بريد إلكتروني غير صالح'),
    password: z
        .string()
        .min(6, 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل'),
});