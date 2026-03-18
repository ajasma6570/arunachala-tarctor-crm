import { z } from "zod";
import {
  Role,
  scheduleStatus,
  serviceType,
  Warranty,
} from "../types/domainTypes";

export const userBody = z
  .object({
    name: z
      .string()
      .trim()
      .min(4, "Name must be at least 4 characters")
      .max(50, "Name is too long"),

    username: z
      .string()
      .trim()
      .min(4, "Name must be at least 4 characters")
      .max(50, "Name is too long"),
    email: z.string().email("Invalid email format").toLowerCase().trim(),
    phone: z.string().min(10, "Mobile number must be at least 10 digits"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter"),

    role: z.nativeEnum(Role).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export type UserBody = z.infer<typeof userBody>;

export const updateUserSchema = userBody.partial();

export const userLogin = z.object({
  username: z
    .string()
    .trim()
    .min(4, "Name must be at least 4 characters")
    .max(50, "Name is too long"),
  password: z
    .string()
    .min(6, "Invalid Password")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter"),
});

export type UserLoginDTO = z.infer<typeof userLogin>;

export const createCustomerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").trim(),
  email: z.string().email("Invalid email format").toLowerCase().trim(),
  phone: z.string().min(10, "Mobile number must be at least 10 digits").max(15),
  address: z
    .string()
    .min(3, "Address must be at least 3 characters")
    .max(500, "Address is too long"),

  vehicle: z
    .object({
      model: z
        .string()
        .trim()
        .min(2, "Model must be at least 2 characters")
        .max(100, "Model name is too long"),
      chassisNumber: z
        .string()
        .trim()
        .min(5, "Chassis number must be at least 5 characters")
        .max(100, "Chassis number is too long"),
      engineNumber: z
        .string()
        .trim()
        .min(5, "Engine number must be at least 5 characters")
        .max(100, "Engine number is too long"),
      saleDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((date) => !isNaN(new Date(date).getTime()), "Invalid sale date")
        .transform((val) => new Date(val)),
      warrantyStatus: z.nativeEnum(Warranty),
      branch: z.string().min(2, "Branch name is required").trim(),
      hmr: z
        .number()
        .int()
        .positive("HMR must be a positive integer")
        .optional(),
    })
    .strict(),
});

export const updateCustomerSchema = z.object({
  // Optional Customer Fields
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .trim()
    .optional(),
  email: z
    .string()
    .email("Invalid email format")
    .toLowerCase()
    .trim()
    .optional(),
  phone: z
    .string()
    .min(10, "Mobile number must be at least 10 digits")
    .max(15)
    .optional(),
  address: z
    .string()
    .min(3, "Address must be at least 3 characters")
    .max(500, "Address is too long")
    .optional(),

  // Optional Vehicle Object
  vehicle: z
    .object({
      model: z
        .string()
        .trim()
        .min(2, "Model must be at least 2 characters")
        .max(100, "Model name is too long")
        .optional(),
      chassisNumber: z
        .string()
        .trim()
        .min(5, "Chassis number must be at least 5 characters")
        .max(100, "Chassis number is too long")
        .optional(),
      engineNumber: z
        .string()
        .trim()
        .min(5, "Engine number must be at least 5 characters")
        .max(100, "Engine number is too long")
        .optional(),
      saleDate: z
        .string()
        .transform((val) => {
          const [year, month, day] = val.split("-").map(Number);
          return new Date(Date.UTC(year, month - 1, day));
        })
        .optional(),
      warrantyStatus: z.nativeEnum(Warranty).optional(),
      branch: z.string().min(2, "Branch name is required").trim().optional(),
      hmr: z
        .number()
        .int()
        .positive("HMR must be a positive integer")
        .optional(),
    })
    .strict()
    .optional(),
});

export const technicianSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name is too long"),

    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),

    branch: z
      .string()
      .trim()
      .min(2, "Branch name must be at least 2 characters")
      .max(100, "Branch name is too long"),

    isActive: z.boolean().optional(),
  })
  .strict();

export const updateTechnicianSchema = technicianSchema.partial();

export const createScheduleSchema = z
  .object({
    scheduleDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid schedule date format")
      .refine((date) => !isNaN(new Date(date).getTime()), "Invalid sale date")
      .transform((val) => new Date(val)),

    scheduleTime: z
      .string()
      .regex(
        /^([01]\d|2[0-3]):([0-5]\d)$/,
        "Time must be in HH:mm (24-hour) format",
      )
      .transform((val) => {
        const [hours, minutes] = val.split(":").map(Number);

        const date = new Date(0);
        date.setUTCHours(hours, minutes, 0, 0);

        return date;
      }),
    technicianId: z.string().uuid("Invalid technician ID"),

    vehicleId: z.string().uuid("Invalid vehicle ID"),

    status: z.nativeEnum(scheduleStatus),

    serviceType: z
      .array(z.nativeEnum(serviceType))
      .min(1, "At least one service type is required"),

    note: z.string().max(500, "Note cannot exceed 500 characters").optional(),

    hmr: z
      .number()
      .int("HMR must be an integer")
      .nonnegative("HMR cannot be negative"),
  })
  .strict();

export type createScheduleSchemaDTO = z.infer<typeof createScheduleSchema>;

export const updateScheduleSchema = createScheduleSchema.partial();

export const createServiceSchema = z
  .object({
    serviceType: z
      .array(z.nativeEnum(serviceType))
      .min(1, "At least one service type is required"),

    serviceDate: z
      .string()
      .min(1, "Service date is required")
      .transform((val) => new Date(val))
      .refine((date) => !isNaN(date.getTime()), {
        message: "Invalid service date",
      }),

    engineOilDueDate: z
      .string()
      .nullable()
      .transform((val) => (val ? new Date(val) : null))
      .refine((date) => date === null || !isNaN(date.getTime()), {
        message: "Invalid engine oil due date",
      })
      .optional(),

    transmissionOilDueDate: z
      .string()
      .nullable()
      .transform((val) => (val ? new Date(val) : null))
      .refine((date) => date === null || !isNaN(date.getTime()), {
        message: "Invalid transmission oil due date",
      })
      .optional(),

    hmr: z
      .number()
      .int("HMR must be an integer")
      .nonnegative("HMR cannot be negative"),

    note: z.string().max(500, "Note cannot exceed 500 characters").optional(),

    vehicleId: z.string().uuid("Invalid vehicle ID"),

    technicianId: z.string().uuid("Invalid technician ID"),
  })
  .strict();

export type serviceRecordDTO = z.infer<typeof createServiceSchema>;
export const updateServiceSchema = createServiceSchema.partial();
