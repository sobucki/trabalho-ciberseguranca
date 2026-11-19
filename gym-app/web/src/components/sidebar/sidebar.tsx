"use client";

import {
  Box,
  Flex,
  Button,
  Drawer,
  Heading,
  Icon,
  IconButton,
  Stack,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import {
  FiCalendar,
  FiClipboard,
  FiMenu,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { MdEmojiEvents } from "react-icons/md";
import { useColorModeValue } from "../ui/color-mode";
import { useRouter } from "@tanstack/react-router";

const Sidebar = () => {
  const { open, onOpen, onClose } = useDisclosure();
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const bgColor = useColorModeValue("white", "gray.800");
  const router = useRouter();

  return (
    <>
      <Flex
        as="header"
        display={{ base: "flex", md: "none" }}
        align="center"
        justify="space-between"
        w="100%"
        h="16"
        px={4}
        bg={bgColor}
        borderBottom="1px"
        borderColor={borderColor}
        position="fixed"
        top="0"
        left="0"
        zIndex="docked"
      >
        <Flex align="center" gap={2}>
          <IconButton
            aria-label="Abrir menu"
            onClick={onOpen}
            size="lg"
            colorScheme="brand"
          >
            <FiMenu />
          </IconButton>
          <Heading size="md">Running Coach</Heading>
        </Flex>
      </Flex>

      {/* 2) Sidebar fixa (md+) e empurrada pra baixo em base */}
      <Box
        as="nav"
        w={{ base: "0", md: "250px" }}
        h="100vh"
        pt={{ base: "0", md: 0 }}
        p={{ base: "0", md: 5 }}
        bg={bgColor}
        borderRight={{ base: "none", md: "1px" }}
        borderColor={borderColor}
        display={{ base: "none", md: "block" }}
        position="fixed"
        top="0"
        left="0"
      >
        <VStack align="start" gap={4}>
          <Heading size="md">Running Coach</Heading>
          <Stack w="full" gap={2}>
            <Button
              colorScheme="brand"
              variant="solid"
              justifyContent="start"
              onClick={() => router.navigate({ to: "/" })}
            >
              <Icon as={FiClipboard} /> Dashboard
            </Button>
            <Button variant="ghost" justifyContent="start">
              <Icon as={FiUsers} /> Alunos
            </Button>
            <Button variant="ghost" justifyContent="start">
              <Icon as={FiCalendar} /> Treinos
            </Button>
            <Button variant="ghost" justifyContent="start">
              <Icon as={MdEmojiEvents} /> Eventos
            </Button>
            <Button variant="ghost" justifyContent="start">
              <Icon as={FiUser} /> Perfil
            </Button>
          </Stack>
        </VStack>
      </Box>

      {/* 3) Drawer para mobile (menu lateral) */}
      <Drawer.Root
        open={open}
        onOpenChange={(detail) => (detail.open ? onOpen() : onClose())}
      >
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg={bgColor} pt="16">
            {" "}
            {/* pt="16" para ficar abaixo do header */}
            <Drawer.Header borderBottom="1px" borderColor={borderColor}>
              <Drawer.Title asChild>
                <Heading size="md">Running Coach</Heading>
              </Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <IconButton
                  aria-label="Fechar menu"
                  position="absolute"
                  top="4"
                  right="4"
                  variant="ghost"
                  size="sm"
                >
                  <FiX />
                </IconButton>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body>
              <VStack align="start" gap={4}>
                <Stack w="full" gap={2}>
                  <Button
                    colorScheme="brand"
                    variant="solid"
                    justifyContent="start"
                    w="full"
                    onClick={onClose}
                  >
                    <Icon as={FiClipboard} /> Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    justifyContent="start"
                    w="full"
                    onClick={onClose}
                  >
                    <Icon as={FiUsers} /> Alunos
                  </Button>
                  <Button
                    variant="ghost"
                    justifyContent="start"
                    w="full"
                    onClick={onClose}
                  >
                    <Icon as={FiCalendar} /> Treinos
                  </Button>
                  <Button
                    variant="ghost"
                    justifyContent="start"
                    w="full"
                    onClick={onClose}
                  >
                    <Icon as={MdEmojiEvents} /> Eventos
                  </Button>
                  <Button
                    variant="ghost"
                    justifyContent="start"
                    w="full"
                    onClick={onClose}
                  >
                    <Icon as={FiUser} /> Perfil
                  </Button>
                </Stack>
              </VStack>
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Drawer.Root>
    </>
  );
};

export default Sidebar;
