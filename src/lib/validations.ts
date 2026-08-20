import { z } from "zod";

const phoneRegex = /^01[0-25][0-9]{8}$/; // أرقام مصرية: 01 + رقم شبكة + 8 أرقام

const optionalPhone = z
  .string()
  .optional()
  .refine((v) => !v || v.trim() === "" || phoneRegex.test(v.trim()), {
    message: "رقم التليفون مش صحيح.",
  });

export const memberSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "اكتب اسم المخدوم الأول.")
    .min(3, "اكتب اسم المخدوم بالكامل."),
  study_year: z.enum(["خامسة ابتدائي", "سادسة ابتدائي"], {
    errorMap: () => ({ message: "اختار السنة الدراسية." }),
  }),
  birth_date: z
    .string()
    .nullable()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), { message: "تاريخ الميلاد مش صحيح." })
    .refine((v) => !v || new Date(v + "T00:00:00").getTime() <= Date.now(), { message: "متقدرش تدخل تاريخ في المستقبل." }),
  phone: optionalPhone,
  father_phone: optionalPhone,
  mother_phone: optionalPhone,
  address: z.string().optional(),
  hobbies: z.string().optional(),
  favorites: z.string().optional(),
  notes: z.string().optional(),
  custom_fields: z
    .array(
      z.object({
        label: z.string().trim().min(1, "اكتب اسم التصنيف."),
        value: z.string().trim().min(1, "اكتب القيمة."),
      })
    )
    .optional(),
});

export type MemberSchema = z.infer<typeof memberSchema>;

export const servantSchema = z.object({
  full_name: z.string().trim().min(3, "اكتب اسم الخادم بالكامل."),
  username: z
    .string()
    .trim()
    .min(3, "اسم المستخدم لازم يكون 3 حروف على الأقل.")
    .regex(/^[a-zA-Z0-9_]+$/, "اسم المستخدم يكون بالإنجليزي وأرقام و _ بس."),
  password: z.string().min(6, "كلمة السر لازم تكون 6 حروف على الأقل.").optional(),
});

export type ServantSchema = z.infer<typeof servantSchema>;
