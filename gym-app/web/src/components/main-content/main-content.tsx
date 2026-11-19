import {
  Avatar,
  Box,
  Button,
  Flex,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "../../auth";
import { api } from "../../services/api";
import type { Assessment, Student, Training } from "../../services/api";
const MainContent = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<{
    students: Student[];
    trainings: Training[];
    assessments: Assessment[];
  } | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    Promise.all([
      api<Student[]>("/students"),
      api<Training[]>("/trainings"),
      api<Assessment[]>("/physical-assessments"),
    ])
      .then(([students, trainings, assessments]) => {
        if (active) setData({ students, trainings, assessments });
      })
      .catch(() => {
        if (active) setError("Não foi possível carregar o resumo.");
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <Stack gap="6">
      <Box>
        <Heading size="2xl">Olá, {user?.name}!</Heading>
        <Text color="gray.600" mt="2">
          Seu acompanhamento de corrida · Ambiente acadêmico com dados fictícios
        </Text>
      </Box>
      {error && (
        <Box role="alert">
          <Text color="red.700">{error}</Text>
          <Button onClick={() => setAttempt((value) => value + 1)}>
            Tentar novamente
          </Button>
        </Box>
      )}
      {!data && !error && <Text role="status">Carregando resumo…</Text>}
      {data && (
        <>
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
            {[
              [
                user?.role === "professor"
                  ? "Alunos sob sua orientação"
                  : "Sua ficha",
                data.students.length,
              ],
              ["Treinos registrados", data.trainings.length],
              ["Avaliações físicas", data.assessments.length],
            ].map(([label, count]) => (
              <Box
                key={label}
                p="6"
                bg="white"
                borderRadius="lg"
                borderWidth="1px"
              >
                <Text color="gray.600">{label}</Text>
                <Heading size="3xl" mt="2" color="blue.700">
                  {count}
                </Heading>
              </Box>
            ))}
          </SimpleGrid>
          <Flex justify="space-between" align="center">
            <Heading size="xl">Treinos</Heading>
            <Button
              variant="outline"
              onClick={() => void navigate({ to: "/alunos" })}
            >
              {user?.role === "professor"
                ? "Gerenciar alunos"
                : "Ver meus dados"}
            </Button>
          </Flex>
          <Stack gap="3">
            {data.trainings.length === 0 && (
              <Box bg="white" p="6" borderRadius="lg">
                Nenhum treino registrado.
              </Box>
            )}
            {data.trainings.map((training) => {
              const name =
                data.students.find(
                  (student) => student.id === training.student_id,
                )?.name || "Aluno";
              return (
                <Flex
                  key={training.id}
                  bg="white"
                  p="5"
                  borderRadius="lg"
                  borderWidth="1px"
                  gap="4"
                  align="center"
                >
                  <Avatar.Root colorPalette="blue">
                    <Avatar.Fallback
                      name={name.replace(/\s*\(fictício\)/, "")}
                    />
                  </Avatar.Root>
                  <Box>
                    <Text fontWeight="bold">{name}</Text>
                    <Text color="gray.600">
                      {training.type || "Treino"} ·{" "}
                      {training.date
                        .slice(0, 10)
                        .split("-")
                        .reverse()
                        .join("/")}
                    </Text>
                    <Text fontSize="sm">{training.details}</Text>
                  </Box>
                </Flex>
              );
            })}
          </Stack>
          <Heading size="xl">Avaliações físicas</Heading>
          <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
            {data.assessments.length === 0 && (
              <Text>Nenhuma avaliação registrada.</Text>
            )}
            {data.assessments.map((item) => (
              <Box
                key={item.id}
                bg="white"
                p="5"
                borderRadius="lg"
                borderWidth="1px"
              >
                <Text fontWeight="bold">
                  {
                    data.students.find(
                      (student) => student.id === item.student_id,
                    )?.name
                  }
                </Text>
                <Text color="gray.600">
                  {item.date.slice(0, 10).split("-").reverse().join("/")} · VO₂
                  máx.: {item.vo2max ?? "—"}
                </Text>
                <Text fontSize="sm">{item.notes}</Text>
              </Box>
            ))}
          </SimpleGrid>
        </>
      )}
    </Stack>
  );
};
export default MainContent;
