import { createHash, randomBytes, createHmac } from 'crypto';

// Password hashing
export const hashPassword = async (password: string, salt?: string): Promise<{ hash: string; salt: string }> => {
  const saltBuffer = salt ? Buffer.from(salt, 'hex') : randomBytes(16);
  const hash = createHash('sha256')
    .update(password)
    .update(saltBuffer)
    .digest('hex');
  
  return {
    hash,
    salt: saltBuffer.toString('hex'),
  };
};

export const verifyPassword = async (password: string, hash: string, salt: string): Promise<boolean> => {
  const { hash: computedHash } = await hashPassword(password, salt);
  return computedHash === hash;
};

// PIN hashing (separate from password for security)
export const hashPin = async (pin: string, salt?: string): Promise<{ hash: string; salt: string }> => {
  const saltBuffer = salt ? Buffer.from(salt, 'hex') : randomBytes(16);
  const hash = createHash('sha256')
    .update(pin)
    .update(saltBuffer)
    .update('PIN_SALT') // Separate salt namespace for PINs
    .digest('hex');
  
  return {
    hash,
    salt: saltBuffer.toString('hex'),
  };
};

export const verifyPin = async (pin: string, hash: string, salt: string): Promise<boolean> => {
  const { hash: computedHash } = await hashPin(pin, salt);
  return computedHash === hash;
};

// Device fingerprinting
export const generateDeviceFingerprint = (userAgent: string, ip: string): string => {
  const fingerprint = createHash('sha256')
    .update(userAgent)
    .update(ip)
    .update(randomBytes(8).toString('hex'))
    .digest('hex');
  
  return fingerprint;
};

// Secure token generation
export const generateSecureToken = (length: number = 32): string => {
  return randomBytes(length).toString('hex');
};

// HMAC for API signatures
export const createHmacSignature = (data: string, secret: string): string => {
  return createHmac('sha256', secret)
    .update(data)
    .digest('hex');
};

export const verifyHmacSignature = (data: string, signature: string, secret: string): boolean => {
  const expectedSignature = createHmacSignature(data, secret);
  return signature === expectedSignature;
};

// Checksum for data integrity
export const calculateChecksum = (data: any): string => {
  const dataString = typeof data === 'string' ? data : JSON.stringify(data);
  return createHash('sha256').update(dataString).digest('hex');
};

export const verifyChecksum = (data: any, expectedChecksum: string): boolean => {
  const actualChecksum = calculateChecksum(data);
  return actualChecksum === expectedChecksum;
};
