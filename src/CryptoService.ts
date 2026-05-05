export interface VaultHeader {
  version: number;
  salt: Uint8Array;
  nonce: Uint8Array;
  iterations: number;
}

export interface VaultEntry {
  id: string;
  name: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  category: string;
  createdAt: number;
  updatedAt: number;
}

export interface VaultData {
  entries: VaultEntry[];
}

export const VAULT_VERSION = 1;
export const PBKDF2_ITERATIONS = 200000;
export const SALT_LENGTH = 16;
export const NONCE_LENGTH = 12;

export class CryptoService {
  private static textEncoder = new TextEncoder();
  private static textDecoder = new TextDecoder();

  private static async deriveKey(
    password: string,
    salt: Uint8Array,
    iterations: number
  ): Promise<CryptoKey> {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      this.textEncoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as unknown as BufferSource,
        iterations: iterations,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  private static generateSalt(): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  }

  private static generateNonce(): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(NONCE_LENGTH));
  }

  public static async encryptVault(
    data: VaultData,
    password: string
  ): Promise<{ header: VaultHeader; ciphertext: Uint8Array }> {
    const salt = this.generateSalt();
    const nonce = this.generateNonce();
    const iterations = PBKDF2_ITERATIONS;

    const key = await this.deriveKey(password, salt, iterations);
    const plaintext = this.textEncoder.encode(JSON.stringify(data));

    const ciphertextBuffer = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce as unknown as BufferSource },
      key,
      plaintext
    );

    const ciphertext = new Uint8Array(ciphertextBuffer);

    return {
      header: {
        version: VAULT_VERSION,
        salt,
        nonce,
        iterations,
      },
      ciphertext,
    };
  }

  public static async decryptVault(
    fileBuffer: Uint8Array,
    password: string
  ): Promise<VaultData> {
    try {
      let offset = 0;

      const versionView = new DataView(fileBuffer.buffer, offset, 4);
      const version = versionView.getUint32(0, true);
      offset += 4;

      if (version !== VAULT_VERSION) {
        throw new Error('Unsupported vault version');
      }

      const salt = new Uint8Array(fileBuffer.buffer, offset, SALT_LENGTH);
      offset += SALT_LENGTH;

      const nonce = new Uint8Array(fileBuffer.buffer, offset, NONCE_LENGTH);
      offset += NONCE_LENGTH;

      const iterationsView = new DataView(fileBuffer.buffer, offset, 4);
      const iterations = iterationsView.getUint32(0, true);
      offset += 4;

      const ciphertext = new Uint8Array(fileBuffer.buffer, offset);

      const key = await this.deriveKey(password, salt, iterations);

      const plaintextBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: nonce as unknown as BufferSource },
        key,
        ciphertext as unknown as BufferSource
      );

      const plaintext = this.textDecoder.decode(plaintextBuffer);
      return JSON.parse(plaintext) as VaultData;
    } catch (error) {
      throw new Error('验证失败');
    }
  }

  public static serializeVault(header: VaultHeader, ciphertext: Uint8Array): Uint8Array {
    const totalLength = 4 + SALT_LENGTH + NONCE_LENGTH + 4 + ciphertext.length;
    const buffer = new Uint8Array(totalLength);
    let offset = 0;

    const versionView = new DataView(buffer.buffer, offset, 4);
    versionView.setUint32(0, header.version, true);
    offset += 4;

    buffer.set(header.salt, offset);
    offset += SALT_LENGTH;

    buffer.set(header.nonce, offset);
    offset += NONCE_LENGTH;

    const iterationsView = new DataView(buffer.buffer, offset, 4);
    iterationsView.setUint32(0, header.iterations, true);
    offset += 4;

    buffer.set(ciphertext, offset);

    return buffer;
  }
}
