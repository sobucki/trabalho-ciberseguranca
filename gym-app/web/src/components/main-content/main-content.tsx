import {
  Box,
  Flex,
  Grid,
  Heading,
  Text,
  VStack,
  Icon,
  Stack,
  Button,
} from "@chakra-ui/react";
import { useColorModeValue } from "../ui/color-mode";
import { MdEmojiEvents, MdFitnessCenter } from "react-icons/md";
import { FiCalendar, FiClipboard, FiUsers } from "react-icons/fi";

const MainContent = () => {
  const cardBg = useColorModeValue("white", "gray.50");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  return (
    <VStack align="start">
      {/* Header */}
      <Box>
        <Heading size="lg">Bom dia, Carlos!</Heading>
        <Text fontSize="md" color="gray.600">
          Aqui está o resumo do seu dia
        </Text>
      </Box>

      {/* Quick Summary */}
      <Grid
        templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }}
        gap={4}
        w="full"
      >
        <Flex
          p={5}
          bg={cardBg}
          borderRadius="lg"
          border="1px"
          borderColor={borderColor}
          align="center"
          justify="space-between"
        >
          <Box>
            <Text fontSize="sm" color="gray.500">
              Alunos Ativos
            </Text>
            <Heading size="md">24</Heading>
          </Box>
          <Icon as={FiUsers} boxSize={6} color="blue.500" />
        </Flex>
        <Flex
          p={5}
          bg={cardBg}
          borderRadius="lg"
          border="1px"
          borderColor={borderColor}
          align="center"
          justify="space-between"
        >
          <Box>
            <Text fontSize="sm" color="gray.500">
              Treinos Hoje
            </Text>
            <Heading size="md">8</Heading>
          </Box>
          <Icon as={MdFitnessCenter} boxSize={6} color="green.500" />
        </Flex>
        <Flex
          p={5}
          bg={cardBg}
          borderRadius="lg"
          border="1px"
          borderColor={borderColor}
          align="center"
          justify="space-between"
        >
          <Box>
            <Text fontSize="sm" color="gray.500">
              Próximo Evento
            </Text>
            <Heading size="md">Em 5 dias</Heading>
          </Box>
          <Icon as={MdEmojiEvents} boxSize={6} color="orange.400" />
        </Flex>
      </Grid>

      <Flex direction={{ base: "column", md: "row" }} gap={6} w="full">
        <Box flex="2">
          {/* Treinos do Dia */}
          <Box mb={6}>
            <Heading size="md" mb={3}>
              Treinos de Hoje
            </Heading>
            <Stack>
              {[
                {
                  name: "Ana Silva",
                  type: "Treino de Pista",
                  time: "08:00",
                  avatar: "https://i.pravatar.cc/50?img=1",
                },
                {
                  name: "João Santos",
                  type: "Treino de Academia",
                  time: "10:30",
                  avatar: "https://i.pravatar.cc/50?img=2",
                },
                {
                  name: "Maria Costa",
                  type: "Treino Intervalado",
                  time: "16:00",
                  avatar: "https://i.pravatar.cc/50?img=3",
                },
              // `_aluno` em vez de `aluno`: o bloco que consumia este item esta
              // comentado logo abaixo (HStack com Avatar, nome, tipo e horario),
              // o que deixava a variavel sem uso e fazia o `tsc -b` falhar com
              // TS6133 por causa de noUnusedParameters. O prefixo `_` destrava
              // o build sem mudar o que a tela mostra. PENDENTE: restaurar
              // aquele bloco com a API de Avatar do Chakra v3 - hoje a lista
              // renderiza tres cartoes vazios.
              ].map((_aluno, idx) => (
                <Flex
                  key={idx}
                  bg={cardBg}
                  p={4}
                  borderRadius="lg"
                  border="1px"
                  borderColor={borderColor}
                  align="center"
                  justify="space-between"
                >
                  {/* <HStack>
                    <Avatar
                      size="sm"
                      src={aluno.avatar}
                      name={aluno.name}
                    />
                    <Box>
                      <Text fontWeight="bold">{aluno.name}</Text>
                      <Text fontSize="sm" color="gray.500">
                        {aluno.type} • {aluno.time}
                      </Text>
                    </Box>
                  </HStack> */}
                  <Button size="sm" colorScheme="blue">
                    Visualizar
                  </Button>
                </Flex>
              ))}
            </Stack>
          </Box>

          {/* Feedbacks */}
          <Box>
            <Heading size="md" mb={3}>
              Feedbacks Recentes
            </Heading>
            <Stack>
              <Box
                p={4}
                borderRadius="lg"
                bg="blue.50"
                border="1px"
                borderColor={borderColor}
              >
                <Text fontWeight="bold">Paula Oliveira</Text>
                <Text fontSize="sm" mt={1}>
                  "Treino muito bom! Me senti mais forte hoje."
                </Text>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Há 2 horas
                </Text>
              </Box>
              <Box
                p={4}
                borderRadius="lg"
                bg="green.50"
                border="1px"
                borderColor={borderColor}
              >
                <Text fontWeight="bold">Ricardo Lima</Text>
                <Text fontSize="sm" mt={1}>
                  "Consegui bater meu recorde pessoal!!"
                </Text>
                <Text fontSize="xs" color="gray.500" mt={1}>
                  Há 5 horas
                </Text>
              </Box>
            </Stack>
          </Box>
        </Box>

        {/* Side Right */}
        <Box flex="1">
          {/* Ações Rápidas */}
          <Box mb={6}>
            <Heading size="md" mb={3}>
              Ações Rápidas
            </Heading>
            <Stack>
              <Button colorScheme="blue">
                <FiUsers /> Cadastrar Novo Aluno
              </Button>
              <Button variant="outline">
                <FiClipboard /> Criar Treino
              </Button>
              <Button variant="outline">
                <FiCalendar /> Criar Evento
              </Button>
            </Stack>
          </Box>

          {/* Próximos Eventos */}
          <Box>
            <Heading size="md" mb={3}>
              Próximos Eventos
            </Heading>
            <Stack>
              <Box
                p={4}
                borderRadius="lg"
                bg={cardBg}
                border="1px"
                borderColor={borderColor}
              >
                <Text fontWeight="bold">
                  Corrida de São Paulo{" "}
                  <Text as="span" color="red.500">
                    • 5 dias
                  </Text>
                </Text>
                <Text fontSize="sm" color="gray.500">
                  15 de Dezembro • 10km
                </Text>
                <Button mt={2} size="sm" colorScheme="blue">
                  Ver detalhes
                </Button>
              </Box>
              <Box
                p={4}
                borderRadius="lg"
                bg={cardBg}
                border="1px"
                borderColor={borderColor}
              >
                <Text fontWeight="bold">
                  Maratona do Rio{" "}
                  <Text as="span" color="orange.400">
                    • 15 dias
                  </Text>
                </Text>
                <Text fontSize="sm" color="gray.500">
                  25 de Dezembro • 42km
                </Text>
                <Button mt={2} size="sm" colorScheme="blue">
                  Ver detalhes
                </Button>
              </Box>
            </Stack>
          </Box>
        </Box>
      </Flex>
    </VStack>
  );
};

export default MainContent;
