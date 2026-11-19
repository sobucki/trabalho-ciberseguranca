import { Box, Button, Heading, Stack, Text } from "@chakra-ui/react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { FiClipboard, FiLogOut, FiUsers } from "react-icons/fi";
import { useState } from "react";
import { useAuth } from "../../auth";
const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  async function leave() {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch {
      setError("Não foi possível sair. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Box
      as="nav"
      aria-label="Menu principal"
      bg="white"
      borderRightWidth="1px"
      position="fixed"
      top="0"
      left="0"
      w={{ base: "full", md: "250px" }}
      h={{ base: "auto", md: "100vh" }}
      p={{ base: "3", md: "6" }}
      zIndex="10"
    >
      <Heading size="lg" mb={{ base: "2", md: "8" }}>
        Running Coach
      </Heading>
      <Stack direction={{ base: "row", md: "column" }} gap="2">
        <Button
          justifyContent="start"
          variant={path === "/" ? "subtle" : "ghost"}
          colorPalette="blue"
          onClick={() => void navigate({ to: "/" })}
        >
          <FiClipboard />
          Visão geral
        </Button>
        <Button
          justifyContent="start"
          variant={path === "/alunos" ? "subtle" : "ghost"}
          colorPalette="blue"
          onClick={() => void navigate({ to: "/alunos" })}
        >
          <FiUsers />
          {user?.role === "professor" ? "Alunos" : "Meus dados"}
        </Button>
        <Button
          justifyContent="start"
          variant="ghost"
          onClick={leave}
          loading={busy}
        >
          <FiLogOut />
          Sair
        </Button>
      </Stack>
      <Box mt="8" display={{ base: "none", md: "block" }}>
        <Text fontWeight="semibold">{user?.name}</Text>
        <Text color="gray.600" fontSize="sm">
          {user?.role === "professor" ? "Professor" : "Aluno"} · Demonstração
        </Text>
      </Box>
      {error && (
        <Text role="alert" color="red.700">
          {error}
        </Text>
      )}
    </Box>
  );
};
export default Sidebar;
