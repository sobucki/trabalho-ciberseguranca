import { seed } from "../src/seed";
import { supabase } from "../src/services/supabase";
import { passwordProvider } from "../src/modules/auth/password";
it("gera senhas aleatórias fortes e só as exibe ao criar a conta", async () => {
  delete process.env.SEED_PASSWORD;
  const output: string[] = [];
  await seed((message) => output.push(message));
  const lines = output.filter((line) => line.includes("Senha inicial"));
  expect(lines).toHaveLength(4);
  const passwords = lines.map((line) => line.split(": ").pop()!);
  expect(new Set(passwords).size).toBe(4);
  expect(passwords.every((password) => password.length >= 24)).toBe(true);
  const user = (
    await supabase
      .from("users")
      .select("*")
      .eq("email", "professor@example.test")
      .single()
  ).data;
  expect(await passwordProvider.verify(user.password_hash!, passwords[0])).toBe(
    true,
  );
  const repeated = jest.fn();
  await seed(repeated);
  expect(repeated).toHaveBeenCalledTimes(1);
  expect(repeated.mock.calls[0][0]).not.toContain("Senha");
});
