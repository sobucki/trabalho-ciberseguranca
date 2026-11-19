import { Request, RequestHandler, Response } from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../../services/supabase";
import { User } from "../../models/User";
import { AppError } from "../../shared/http/security";
const cookieName = "gym_session";
export const sessionSeconds = 15 * 60;
export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32)
    throw new Error("Configure JWT_SECRET com pelo menos 32 bytes aleatórios.");
  return secret;
}
const options = () => ({
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.COOKIE_SECURE === "true",
  path: "/api",
});
function readToken(req: Request) {
  return req.headers.cookie
    ?.split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
}
export async function startSession(res: Response, user: User) {
  const { data: session } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      expires_at: Date.now() + sessionSeconds * 1000,
    })
    .select()
    .single();
  const token = jwt.sign({}, jwtSecret(), {
    algorithm: "HS256",
    subject: user.id,
    jwtid: session.id,
    expiresIn: sessionSeconds,
    issuer: "gym-app",
    audience: "gym-web",
  });
  // A mesma origem dispensa CORS; HttpOnly impede leitura por JS e SameSite=Strict reduz CSRF. Nunca persistir no localStorage.
  res.cookie(cookieName, token, {
    ...options(),
    maxAge: sessionSeconds * 1000,
  });
}
export const authenticate: RequestHandler = async (req, res, next) => {
  const token = readToken(req);
  if (!token) throw new AppError(401, "Autenticação necessária.");
  let payload;
  try {
    payload = jwt.verify(token, jwtSecret(), {
      algorithms: ["HS256"],
      issuer: "gym-app",
      audience: "gym-web",
    });
  } catch {
    throw new AppError(401, "Sessão inválida ou expirada.");
  }
  if (typeof payload === "string" || !payload.sub || !payload.jti)
    throw new AppError(401, "Sessão inválida ou expirada.");
  const { data: session } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", payload.jti)
    .single();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", payload.sub)
    .single();
  if (
    !session ||
    session.user_id !== payload.sub ||
    session.expires_at <= Date.now() ||
    !user
  )
    throw new AppError(401, "Sessão inválida ou expirada.");
  // O papel vem do banco em cada chamada: editar o JWT ou mudar de perfil não mantém privilégios antigos.
  res.locals.user = user;
  res.locals.sessionId = session.id;
  next();
};
export async function endSession(res: Response) {
  await supabase.from("sessions").delete().eq("id", res.locals.sessionId);
  res.clearCookie(cookieName, options());
}
