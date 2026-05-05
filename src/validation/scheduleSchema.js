// src/validation/scheduleSchema.js
import { z } from 'zod';

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

const toMinutes = (s) => {
    if (!HHMM.test(s)) return -1;
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m;
};

const baseFields = {
    teacherSubject: z.string().trim().min(1, 'المادة مطلوبة'),
    dayOfWeek:      z.coerce.number().int().min(0, 'يوم غير صحيح').max(6, 'يوم غير صحيح'),
    startTime:      z.string().regex(HHMM, 'صيغة الوقت يجب أن تكون HH:mm'),
    endTime:        z.string().regex(HHMM, 'صيغة الوقت يجب أن تكون HH:mm'),
};

export const createScheduleSchema = z
    .object(baseFields)
    .refine((v) => toMinutes(v.endTime) > toMinutes(v.startTime), {
        message: 'وقت النهاية يجب أن يكون بعد وقت البداية',
        path: ['endTime'],
    });

export const updateScheduleSchema = z
    .object({ ...baseFields, isActive: z.boolean() })
    .refine((v) => toMinutes(v.endTime) > toMinutes(v.startTime), {
        message: 'وقت النهاية يجب أن يكون بعد وقت البداية',
        path: ['endTime'],
    });
