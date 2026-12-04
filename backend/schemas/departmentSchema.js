const { z } = require("zod");

const createDepartmentSchema = z.object({
  name: z.string().min(2, "Department name must be at least 2 characters"),
  description: z.string().max(255).optional(),
});

const updateDepartmentSchema = z
  .object({
    name: z
      .string()
      .min(2, "Department name must be at least 2 characters")
      .optional(),
    description: z.string().max(255).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
module.exports = {
  createDepartmentSchema,
  updateDepartmentSchema,
};
