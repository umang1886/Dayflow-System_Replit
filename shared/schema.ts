
import { pgTable, text, serial, integer, boolean, timestamp, date, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- Users & Roles ---
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(), // Employee ID or Email
  password: text("password").notNull(),
  role: text("role", { enum: ["employee", "hr", "admin"] }).notNull().default("employee"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;


// --- Employee Profiles ---
export const employeeProfiles = pgTable("employee_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  jobTitle: text("job_title"),
  department: text("department"),
  salary: numeric("salary").notNull().default("0"),
  photoUrl: text("photo_url"), // From Object Storage
  resumeUrl: text("resume_url"), // From Object Storage
  startDate: date("start_date"),
});

export const insertEmployeeProfileSchema = createInsertSchema(employeeProfiles).omit({ id: true });
export type EmployeeProfile = typeof employeeProfiles.$inferSelect;
export type InsertEmployeeProfile = z.infer<typeof insertEmployeeProfileSchema>;


// --- Attendance ---
export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  date: date("date").notNull(), // YYYY-MM-DD
  checkIn: timestamp("check_in"),
  checkOut: timestamp("check_out"),
  status: text("status", { enum: ["present", "absent", "half_day", "leave"] }).notNull().default("absent"),
  remarks: text("remarks"),
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true });
export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;


// --- Leave Requests ---
export const leaveRequests = pgTable("leave_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  leaveType: text("leave_type", { enum: ["paid", "sick", "unpaid"] }).notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  reason: text("reason"),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  adminComment: text("admin_comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeaveRequestSchema = createInsertSchema(leaveRequests).omit({ id: true, createdAt: true });
export type LeaveRequest = typeof leaveRequests.$inferSelect;
export type InsertLeaveRequest = z.infer<typeof insertLeaveRequestSchema>;


// --- Payroll ---
export const payroll = pgTable("payroll", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  month: text("month").notNull(), // e.g., "2023-10"
  basicSalary: numeric("basic_salary").notNull(),
  bonuses: numeric("bonuses").default("0"),
  deductions: numeric("deductions").default("0"),
  netSalary: numeric("net_salary").notNull(),
  status: text("status", { enum: ["pending", "paid"] }).notNull().default("pending"),
  generatedAt: timestamp("generated_at").defaultNow(),
});

export const insertPayrollSchema = createInsertSchema(payroll).omit({ id: true, generatedAt: true });
export type Payroll = typeof payroll.$inferSelect;
export type InsertPayroll = z.infer<typeof insertPayrollSchema>;
