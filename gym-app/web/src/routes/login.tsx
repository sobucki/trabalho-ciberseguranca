import { createFileRoute } from "@tanstack/react-router";
import { Box, Button, Heading, Input, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../auth";
export const Route = createFileRoute("/login")({ component: Login });
function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Não foi possível entrar.",
      );
    } finally {
      setPassword("");
      setBusy(false);
    }
  }
  return (
    <Box minH="100vh" bg="gray.100" display="grid" placeItems="center" p="4">
      <Box
        bg="white"
        borderRadius="xl"
        boxShadow="sm"
        p={{ base: "6", md: "10" }}
        w="full"
        maxW="440px"
      >
        <Text color="blue.700" fontWeight="bold" mb="2">
          RUNNING COACH
        </Text>
        <Heading size="2xl">Acesse sua conta</Heading>
        <Text color="gray.600" mt="3" mb="6">
          Seu acompanhamento de corrida em um só lugar.
        </Text>
        <form onSubmit={submit}>
          <Stack gap="4">
            <label>
              E-mail
              <Input
                type="email"
                autoComplete="username"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Senha
              <Input
                type="password"
                autoComplete="current-password"
                required
                maxLength={256}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <Text role="alert" color="red.700">
                {error}
              </Text>
            )}
            <Button type="submit" colorPalette="blue" loading={busy}>
              Entrar
            </Button>
          </Stack>
        </form>
        <Text fontSize="sm" color="gray.500" mt="6">
          Ambiente acadêmico · Dados fictícios
        </Text>
      </Box>
    </Box>
  );
}
