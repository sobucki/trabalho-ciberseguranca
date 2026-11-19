import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Box, Flex } from "@chakra-ui/react";
import { useColorModeValue } from "../components/ui/color-mode";
import { Sidebar } from "../components/sidebar";

const RootComponent = () => {
  const backgroundColor = useColorModeValue("gray.100", "gray.900");

  return (
    <Flex minH="100vh" bg={backgroundColor}>
      <Sidebar />
      <Box
        flex="1"
        ml={{ base: "0", md: "250px" }}
        mt={{ base: "16", md: "0" }}
        p={{ base: "4", md: "6" }}
        w="full"
      >
        <Outlet />
      </Box>
      <TanStackRouterDevtools />
    </Flex>
  );
};

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => (
    <Box p={4}>
      <h1>404 - Página não encontrada</h1>
    </Box>
  ),
});
