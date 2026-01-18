
import { db } from "./db";
import { 
  users, employeeProfiles, attendance, leaveRequests, payroll,
  type User, type InsertUser,
  type EmployeeProfile, type InsertEmployeeProfile,
  type Attendance, type InsertAttendance,
  type LeaveRequest, type InsertLeaveRequest,
  type Payroll, type InsertPayroll
} from "@shared/schema";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { type InsertEmployeeProfile as InsertEmployeeProfileType } from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Employee Profiles
  getEmployeeProfile(userId: number): Promise<EmployeeProfile | undefined>;
  createEmployeeProfile(profile: InsertEmployeeProfile): Promise<EmployeeProfile>;
  updateEmployeeProfile(userId: number, profile: Partial<InsertEmployeeProfile>): Promise<EmployeeProfile>;
  getAllEmployeeProfiles(): Promise<(EmployeeProfile & { user: User })[]>;
  getEmployeeProfileById(id: number): Promise<EmployeeProfile | undefined>;

  // Attendance
  checkIn(userId: number, remarks?: string): Promise<Attendance>;
  checkOut(userId: number, remarks?: string): Promise<Attendance>;
  getAttendance(userId: number, date: string): Promise<Attendance | undefined>;
  getAttendanceHistory(userId?: number, startDate?: string, endDate?: string): Promise<Attendance[]>;

  // Leaves
  createLeaveRequest(request: InsertLeaveRequest): Promise<LeaveRequest>;
  getLeaveRequests(userId?: number, status?: string): Promise<(LeaveRequest & { employee: { fullName: string } })[]>;
  updateLeaveRequestStatus(id: number, status: string, adminComment?: string): Promise<LeaveRequest>;
  getLeaveRequestById(id: number): Promise<LeaveRequest | undefined>;

  // Payroll
  createPayroll(payroll: InsertPayroll): Promise<Payroll>;
  getPayrollHistory(userId?: number, month?: string): Promise<Payroll[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Employee Profiles
  async getEmployeeProfile(userId: number): Promise<EmployeeProfile | undefined> {
    const [profile] = await db.select().from(employeeProfiles).where(eq(employeeProfiles.userId, userId));
    return profile;
  }
  
  async getEmployeeProfileById(id: number): Promise<EmployeeProfile | undefined> {
     const [profile] = await db.select().from(employeeProfiles).where(eq(employeeProfiles.id, id));
     return profile;
  }

  async createEmployeeProfile(profile: InsertEmployeeProfile): Promise<EmployeeProfile> {
    const [newProfile] = await db.insert(employeeProfiles).values(profile).returning();
    return newProfile;
  }

  async updateEmployeeProfile(userId: number, profile: Partial<InsertEmployeeProfile>): Promise<EmployeeProfile> {
    const [updated] = await db
      .update(employeeProfiles)
      .set(profile)
      .where(eq(employeeProfiles.userId, userId))
      .returning();
    return updated;
  }

  async getAllEmployeeProfiles(): Promise<(EmployeeProfile & { user: User })[]> {
    const rows = await db
      .select({
        profile: employeeProfiles,
        user: users
      })
      .from(employeeProfiles)
      .innerJoin(users, eq(employeeProfiles.userId, users.id));
    
    return rows.map(r => ({ ...r.profile, user: r.user }));
  }

  // Attendance
  async checkIn(userId: number, remarks?: string): Promise<Attendance> {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    
    // Check if already checked in
    const existing = await this.getAttendance(userId, today);
    if (existing) {
      // If already checked in, maybe update check-in time if needed? 
      // Ideally prevent double check-in.
      throw new Error("Already checked in today");
    }

    const [record] = await db.insert(attendance).values({
      userId,
      date: today,
      checkIn: now,
      status: "present", // Default to present on check-in
      remarks
    }).returning();
    return record;
  }

  async checkOut(userId: number, remarks?: string): Promise<Attendance> {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();

    const existing = await this.getAttendance(userId, today);
    if (!existing) {
      throw new Error("No check-in record found for today");
    }

    const [record] = await db
      .update(attendance)
      .set({ checkOut: now, remarks: remarks || existing.remarks })
      .where(eq(attendance.id, existing.id))
      .returning();
    return record;
  }

  async getAttendance(userId: number, date: string): Promise<Attendance | undefined> {
    const [record] = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, userId), eq(attendance.date, date)));
    return record;
  }

  async getAttendanceHistory(userId?: number, startDate?: string, endDate?: string): Promise<Attendance[]> {
    let conditions = [];
    if (userId) conditions.push(eq(attendance.userId, userId));
    if (startDate) conditions.push(gte(attendance.date, startDate));
    if (endDate) conditions.push(lte(attendance.date, endDate));

    return db
      .select()
      .from(attendance)
      .where(and(...conditions))
      .orderBy(desc(attendance.date));
  }

  // Leaves
  async createLeaveRequest(request: InsertLeaveRequest): Promise<LeaveRequest> {
    const [leave] = await db.insert(leaveRequests).values(request).returning();
    return leave;
  }

  async getLeaveRequests(userId?: number, status?: string): Promise<(LeaveRequest & { employee: { fullName: string } })[]> {
    let conditions = [];
    if (userId) conditions.push(eq(leaveRequests.userId, userId));
    if (status) conditions.push(eq(leaveRequests.status, status));

    const rows = await db
      .select({
        leave: leaveRequests,
        profile: employeeProfiles
      })
      .from(leaveRequests)
      .innerJoin(employeeProfiles, eq(leaveRequests.userId, employeeProfiles.userId))
      .where(and(...conditions))
      .orderBy(desc(leaveRequests.createdAt));
      
    return rows.map(row => ({
      ...row.leave,
      employee: { fullName: row.profile.fullName }
    })) as any;
  }

  async getLeaveRequestById(id: number): Promise<LeaveRequest | undefined> {
    const [leave] = await db.select().from(leaveRequests).where(eq(leaveRequests.id, id));
    return leave;
  }

  async updateLeaveRequestStatus(id: number, status: string, adminComment?: string): Promise<LeaveRequest> {
    // Cast status to the enum type
    const [updated] = await db
      .update(leaveRequests)
      .set({ 
        status: status as "pending" | "approved" | "rejected", 
        adminComment 
      })
      .where(eq(leaveRequests.id, id))
      .returning();
    return updated;
  }

  // Payroll
  async createPayroll(data: InsertPayroll): Promise<Payroll> {
    const [record] = await db.insert(payroll).values(data).returning();
    return record;
  }

  async getPayrollHistory(userId?: number, month?: string): Promise<Payroll[]> {
    let conditions = [];
    if (userId) conditions.push(eq(payroll.userId, userId));
    if (month) conditions.push(eq(payroll.month, month));

    return db
      .select()
      .from(payroll)
      .where(and(...conditions))
      .orderBy(desc(payroll.month));
  }
}

export const storage = new DatabaseStorage();
