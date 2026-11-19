import {
  createRootRoute,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { AuthProvider, useAuth } from "../auth";
function AuthLayout() {
  const { user, loading, error, retry } = useAuth();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && !error && !user && path !== "/login")
      void navigate({ to: "/login", replace: true });
    if (!loading && user && path === "/login")
      void navigate({ to: "/", replace: true });
  }, [user, loading, error, path, navigate]);
  if (loading)
    return (
      <Box p="8" role="status">
        Verificando sessão…
      </Box>
    );
  if (error)
    return (
      <Box p="8">
        <Text role="alert">{error}</Text>
        <Button onClick={retry}>Tentar novamente</Button>
      </Box>
    );
  if (!user) return path === "/login" ? <Outlet /> : null;
  if (path === "/login") return null;
  return (
    <Flex minH="100vh" bg="gray.100">
      <Sidebar />
      <Box
        flex="1"
        ml={{ base: "0", md: "250px" }}
        mt={{ base: "28", md: "0" }}
        p={{ base: "4", md: "8" }}
        minW="0"
      >
        <Outlet />
      </Box>
    </Flex>
  );
}
export const Route = createRootRoute({
  component: () => (
    <AuthProvider>
      <AuthLayout />
    </AuthProvider>
  ),
  notFoundComponent: () => <Box p="4">404 — Página não encontrada.</Box>,
});
