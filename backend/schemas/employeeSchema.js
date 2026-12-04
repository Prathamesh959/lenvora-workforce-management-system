const { z } = require("zod");

const createEmployeeSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),

  role: z.enum(["ADMIN", "HR", "MANAGER", "EMPLOYEE"]),

  phone: z.string().min(10, "Phone number must be at least 10 characters"),
  designation: z.string().min(2, "Designation must be at least 2 characters"),

  joining_date: z.iso.date("Invalid joining date"),
  department_id: z.number().int().positive("Invalid department ID"),
});

const updateEmployeeSchema = z
  .strictObject({
    phone: z.string().min(10).optional(),

    designation: z.string().min(2).optional(),

    joining_date: z.iso.date().optional(),

    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),

    department_id: z.number().int().positive().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

module.exports = {
  createEmployeeSchema,
  updateEmployeeSchema,
};
