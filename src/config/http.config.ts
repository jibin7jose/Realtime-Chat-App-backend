// constants/http-status.ts

export const HTTPSTATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Type of all status code values (e.g., 200 | 201 | 400 | 401 | ...)
export type HttpStatusCodeType  = (typeof HTTPSTATUS)[keyof typeof HTTPSTATUS];
