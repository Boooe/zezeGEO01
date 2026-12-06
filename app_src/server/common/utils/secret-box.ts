/**
 * 密钥字段加解密。
 *
 * 用途：AI 厂商 Key（geo_ai_keys / geo_ai_key_brands 的 api_key 列）。
 * 设计原则：
 *  - 不新增数据库列，密文直接落在原 api_key 列，靠 "v1:" 前缀区分；
 *  - 读取老数据（明文）时原样返回，写入时自动升级为密文，天然兼容历史数据；
 *  - 主密钥优先取环境变量 GEO_KEY_SECRET，缺失时依次回退到其他服务端密钥，
 *    保证本地开发与现网都不会因为没配新变量而启动失败。
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

const CIPHER_PREFIX = 'v1:';
const KEY_SALT = 'geo-secret-box-v1';
const IV_LENGTH = 12; // GCM 推荐 96 bit

let cachedKey: Buffer | null = null;

function resolveMasterSecret(): string {
  return (
    process.env.GEO_KEY_SECRET ||
    process.env.SECRET_KEY ||
    process.env.JWT_SECRET ||
    process.env.DATABASE_URL ||
    'geo-local-dev-secret'
  );
}

function getDerivedKey(): Buffer {
  if (!cachedKey) {
    cachedKey = scryptSync(resolveMasterSecret(), KEY_SALT, 32);
  }
  return cachedKey;
}

export function isEncryptedSecret(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.startsWith(CIPHER_PREFIX);
}

/** 明文 → 密文。空值返回 null；已是密文则原样返回（幂等）。 */
export function encryptSecret(plain: string | null | undefined): string | null {
  if (!plain) return null;
  if (isEncryptedSecret(plain)) return plain;

  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv('aes-256-gcm', getDerivedKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  const payload = [iv, tag, encrypted].map((buf) => buf.toString('base64')).join('.');
  return `${CIPHER_PREFIX}${payload}`;
}

/** 密文 → 明文。明文输入原样返回；解密失败返回 null，避免拿到脏数据去请求上游。 */
export function decryptSecret(stored: string | null | undefined): string | null {
  if (!stored) return null;
  if (!isEncryptedSecret(stored)) return stored;

  try {
    const parts = stored.slice(CIPHER_PREFIX.length).split('.');
    if (parts.length !== 3) return null;
    const [ivB64, tagB64, dataB64] = parts;

    const decipher = createDecipheriv(
      'aes-256-gcm',
      getDerivedKey(),
      Buffer.from(ivB64, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataB64, 'base64')),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return null;
  }
}

/**
 * 存储值 → 展示用掩码。密文先解密再截取，保证尾 4 位是真的尾 4 位。
 * 解密失败时退化为固定掩码，绝不把密文片段回给前端。
 */
export function maskStoredSecret(
  stored: string | null | undefined,
  masker: (key: string | null) => string | null,
): string | null {
  const plain = decryptSecret(stored);
  if (!plain) {
    return stored ? '****' : null;
  }
  return masker(plain);
}
