import { Flex } from "@chakra-ui/react";
import { useColorModeValue } from "./components/ui/color-mode";
import { Sidebar } from "./components/sidebar";
import { MainContent } from "./components/main-content";

function App() {
  return (
    <Flex minH="100vh" bg={useColorModeValue("gray.100", "gray.900")}>
      {/* Sidebar */}
      <Sidebar />
      <MainContent />

      {/* Main Content */}
    </Flex>
  );
}

export default App;
