export enum LogoutReason {
  USER_INITIATED = 'USER_INITIATED',
  SESSION_EXPIRED = 'SESSION_EXPIRED',
  FORCED = 'FORCED',
  TOKEN_INVALID = 'TOKEN_INVALID'
}

export interface LogoutOptions {
  reason: LogoutReason
  clearCache?: boolean
}
