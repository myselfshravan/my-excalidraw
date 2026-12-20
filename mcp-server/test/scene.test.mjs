import assert from "node:assert/strict";
import test from "node:test";

import {
  decryptScenePayload,
  encryptScenePayload,
  generateEncryptionKey,
  generateShareId,
} from "../build/scene.js";

const SCENE = JSON.stringify({
  type: "excalidraw",
  version: 2,
  elements: [{ id: "a", type: "rectangle", x: 0, y: 0, text: "héllo ✏️" }],
  appState: { viewBackgroundColor: "#ffffff" },
});

test("a scene survives an encrypt → decrypt round trip byte for byte", async () => {
  const key = await generateEncryptionKey();
  const blob = await encryptScenePayload(key, SCENE);
  assert.equal(await decryptScenePayload(key, blob), SCENE);
});

test("the blob uses the web app's framing: concat v1, encoding metadata first, 12-byte IV", async () => {
  const key = await generateEncryptionKey();
  const blob = await encryptScenePayload(key, SCENE);
  const view = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
  assert.equal(view.getUint32(0), 1, "concat-buffer version");
  const metaLen = view.getUint32(4);
  const meta = JSON.parse(
    new TextDecoder().decode(blob.subarray(8, 8 + metaLen)),
  );
  assert.deepEqual(meta, {
    version: 2,
    compression: "pako@1",
    encryption: "AES-GCM",
  });
  assert.equal(view.getUint32(8 + metaLen), 12, "IV length");
});

test("every encryption uses a fresh IV", async () => {
  const key = await generateEncryptionKey();
  const a = await encryptScenePayload(key, SCENE);
  const b = await encryptScenePayload(key, SCENE);
  assert.notDeepEqual(a, b);
});

test("the wrong key or a tampered blob is rejected, never decoded to garbage", async () => {
  const key = await generateEncryptionKey();
  const blob = await encryptScenePayload(key, SCENE);
  await assert.rejects(
    decryptScenePayload(await generateEncryptionKey(), blob),
  );
  const tampered = blob.slice();
  tampered[tampered.length - 1] ^= 0xff;
  await assert.rejects(decryptScenePayload(key, tampered));
});

test("keys and share ids match the formats in #json=<id>,<key> links", async () => {
  const key = await generateEncryptionKey();
  assert.match(key, /^[A-Za-z0-9_-]{22}$/, "128-bit base64url JWK k");
  const id = generateShareId();
  assert.match(id, /^[0-9a-f]{20}$/);
  assert.notEqual(generateShareId(), id);
});
