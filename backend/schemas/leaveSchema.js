const { z } = require("zod");

const createLeaveSchema = z
  .object({
    leave_type: z.enum(["CASUAL", "SICK", "PAID", "UNPAID"]),

    start_date: z.iso.date("Invalid start date"),

    end_date: z.iso.date("Invalid end date"),

    reason: z.string().max(500).optional(),
  })
  .refine((data) => data.end_date >= data.start_date, {
    message: "End date cannot be before start date",
    path: ["end_date"],
  });

module.exports = {
  createLeaveSchema,
};
