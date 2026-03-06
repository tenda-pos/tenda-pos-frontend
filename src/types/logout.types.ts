export enum LogoutReason {
  USER_INITIATED = "USER_INITIATED",
  SESSION_EXPIRED = "SESSION_EXPIRED",
  FORCED = "FORCED",
  TOKEN_INVALID = "TOKEN_INVALID",
  APP_UPDATE = "APP_UPDATE",
}

export interface LogoutOptions {
  reason: LogoutReason
  clearCache?: boolean
}
