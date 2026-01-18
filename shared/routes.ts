
import { z } from 'zod';
import { 
  insertUserSchema, users, 
  insertEmployeeProfileSchema, employeeProfiles,
  insertAttendanceSchema, attendance,
  insertLeaveRequestSchema, leaveRequests,
  insertPayrollSchema, payroll
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.object({ message: z.string() }),
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: z.object({
        username: z.string(),
        password: z.string(),
        fullName: z.string(),
        email: z.string().email(),
        role: z.enum(["employee", "hr"]),
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  employees: {
    list: {
      method: 'GET' as const,
      path: '/api/employees',
      responses: {
        200: z.array(z.custom<typeof employeeProfiles.$inferSelect & { user: typeof users.$inferSelect }>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/employees/:id',
      responses: {
        200: z.custom<typeof employeeProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/employees/:id',
      input: insertEmployeeProfileSchema.partial(),
      responses: {
        200: z.custom<typeof employeeProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/employees',
      input: z.object({
        user: insertUserSchema,
        profile: insertEmployeeProfileSchema.omit({ userId: true })
      }),
      responses: {
        201: z.custom<typeof employeeProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  attendance: {
    checkIn: {
      method: 'POST' as const,
      path: '/api/attendance/check-in',
      input: z.object({
        userId: z.number(),
        remarks: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof attendance.$inferSelect>(),
      }
    },
    checkOut: {
      method: 'POST' as const,
      path: '/api/attendance/check-out',
      input: z.object({
        userId: z.number(),
        remarks: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof attendance.$inferSelect>(),
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/attendance',
      input: z.object({
        userId: z.string().optional(), // Filter by user (admin uses this)
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect>()),
      }
    }
  },
  leaves: {
    create: {
      method: 'POST' as const,
      path: '/api/leave-requests',
      input: insertLeaveRequestSchema,
      responses: {
        201: z.custom<typeof leaveRequests.$inferSelect>(),
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/leave-requests',
      input: z.object({
        userId: z.string().optional(), // Filter
        status: z.string().optional(), // Filter
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof leaveRequests.$inferSelect & { employee: { fullName: string } }>()),
      }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/leave-requests/:id/status',
      input: z.object({
        status: z.enum(["approved", "rejected"]),
        adminComment: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof leaveRequests.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },
  payroll: {
    list: {
      method: 'GET' as const,
      path: '/api/payroll',
      input: z.object({
        userId: z.string().optional(),
        month: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof payroll.$inferSelect>()),
      }
    },
    generate: {
      method: 'POST' as const,
      path: '/api/payroll/generate',
      input: insertPayrollSchema,
      responses: {
        201: z.custom<typeof payroll.$inferSelect>(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
