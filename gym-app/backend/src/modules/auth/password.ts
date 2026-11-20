import { Algorithm, hash, verify } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";
// Binários N-API prontos incluem musl/Alpine: Argon2id evita compilador e custa 64 MiB, três passagens e uma via.
export const hashPassword = (password: string) =>
  hash(password, {
    algorithm: Algorithm.Argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
    outputLen: 32,
  });
export const passwordProvider = {
  verify: async (encoded: string | undefined, password: string) => verify(encoded || await getDummyHash(), password),
};
// Uma conta inexistente também paga o custo do hash, reduzindo enumeração por tempo de resposta.
let dummyHash: Promise<string> | undefined;
export const getDummyHash = () =>
  (dummyHash ??= hashPassword(randomBytes(32).toString("hex")));
