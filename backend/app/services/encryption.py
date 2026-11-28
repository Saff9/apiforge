import hashlib
import hmac
import os

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from app.core.config import settings


def derive_encryption_key(file_id: str) -> bytes:
    key_bytes = settings.SECRET_KEY.encode("utf-8")
    file_id_bytes = file_id.encode("utf-8")
    return hmac.new(key_bytes, file_id_bytes, hashlib.sha256).digest()


def encrypt_file(file_content: bytes, file_id: str) -> bytes:
    key = derive_encryption_key(file_id)
    aesgcm = AESGCM(key)

    nonce = os.urandom(12)

    ciphertext = aesgcm.encrypt(nonce, file_content, None)

    return nonce + ciphertext


def decrypt_file(encrypted_content: bytes, file_id: str) -> bytes:
    key = derive_encryption_key(file_id)
    aesgcm = AESGCM(key)

    nonce = encrypted_content[:12]
    ciphertext = encrypted_content[12:]
    return aesgcm.decrypt(nonce, ciphertext, None)
