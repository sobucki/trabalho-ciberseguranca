import { createFileRoute } from "@tanstack/react-router";
import {
  Box,
  Button,
  Dialog,
  Flex,
  Heading,
  Input,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../auth";
import { api } from "../services/api";
import type { Student } from "../services/api";
export const Route = createFileRoute("/alunos")({ component: Students });
const empty = {
  name: "",
  email: "",
  goal: "",
  birthdate: "",
  height: "",
  weight: "",
  medical_history: "",
  emergency_contact_phone: "",
};
function Students() {
  const { user } = useAuth();
  const professor = user?.role === "professor";
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Student | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true);
    setError("");
    try {
      setStudents(await api<Student[]>("/students"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar alunos.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  function edit(student: Student) {
    setEditing(student.id);
    setShowForm(true);
    setNotice("");
    setError("");
    setForm({
      name: student.name,
      email: "",
      goal: student.goal || "",
      birthdate: student.birthdate?.slice(0, 10) || "",
      height: student.height?.toString() || "",
      weight: student.weight?.toString() || "",
      medical_history: student.medical_history || "",
      emergency_contact_phone: student.emergency_contact_phone || "",
    });
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const { email, height, weight, birthdate, ...fields } = form;
    const data = {
      ...fields,
      ...(editing ? {} : { email: email.trim().toLowerCase() }),
      height: height ? Number(height) : null,
      weight: weight ? Number(weight) : null,
      birthdate: birthdate || null,
    };
    try {
      await api("/students" + (editing ? "/" + editing : ""), {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(data),
      });
      setNotice(editing ? "Aluno atualizado." : "Aluno cadastrado.");
      setShowForm(false);
      setEditing(null);
      setForm(empty);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(student: Student) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/students/" + student.id, { method: "DELETE" });
      setNotice("Aluno excluído.");
      setDeleting(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir.");
    } finally {
      setBusy(false);
    }
  }
  const input = (key: keyof typeof empty) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
  });
  return (
    <Stack gap="6">
      <Dialog.Root
        open={Boolean(deleting)}
        onOpenChange={(event) => {
          if (!event.open && !busy) setDeleting(null);
        }}
      >
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Excluir aluno?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text>
                A ficha de {deleting?.name} será excluída, junto com seus
                treinos e avaliações.
              </Text>
            </Dialog.Body>
            <Dialog.Footer>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => setDeleting(null)}
              >
                Cancelar
              </Button>
              <Button
                colorPalette="red"
                loading={busy}
                onClick={() => {
                  if (deleting) void remove(deleting);
                }}
              >
                Confirmar exclusão
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
      <Flex justify="space-between" align="center" wrap="wrap" gap="4">
        <Box>
          <Heading size="2xl">{professor ? "Alunos" : "Meus dados"}</Heading>
          <Text color="gray.600">
            {professor
              ? "Acompanhe os atletas sob sua orientação."
              : "Consulte sua ficha de acompanhamento."}
          </Text>
        </Box>
        {professor && (
          <Button
            colorPalette="blue"
            disabled={busy}
            onClick={() => {
              setForm(empty);
              setEditing(null);
              setShowForm(true);
              setError("");
            }}
          >
            Novo aluno
          </Button>
        )}
      </Flex>
      {error && (
        <Box role="alert" bg="red.50" p="4" borderRadius="md">
          <Text color="red.700">{error}</Text>
          <Button mt="2" variant="outline" onClick={() => void load()}>
            Atualizar lista
          </Button>
        </Box>
      )}
      {notice && (
        <Text role="status" color="green.700">
          {notice}
        </Text>
      )}
      {professor && showForm && (
        <Box bg="white" p="6" borderRadius="lg" borderWidth="1px">
          <Heading size="lg" mb="4">
            {editing ? "Editar aluno" : "Cadastrar aluno"}
          </Heading>
          <form onSubmit={submit}>
            <Stack gap="4">
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <label>
                  Nome
                  <Input
                    {...input("name")}
                    required
                    minLength={2}
                    maxLength={120}
                  />
                </label>
                {!editing && (
                  <label>
                    E-mail
                    <Input
                      {...input("email")}
                      type="email"
                      required
                      maxLength={254}
                    />
                  </label>
                )}
                <label>
                  Data de nascimento
                  <Input
                    {...input("birthdate")}
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                  />
                </label>
                <label>
                  Objetivo
                  <Input {...input("goal")} maxLength={500} />
                </label>
                <label>
                  Altura (cm)
                  <Input
                    {...input("height")}
                    type="number"
                    min="40"
                    max="250"
                    step="0.1"
                  />
                </label>
                <label>
                  Peso (kg)
                  <Input
                    {...input("weight")}
                    type="number"
                    min="10"
                    max="400"
                    step="0.1"
                  />
                </label>
                <label>
                  Telefone de emergência
                  <Input
                    {...input("emergency_contact_phone")}
                    type="tel"
                    maxLength={30}
                  />
                </label>
              </SimpleGrid>
              <label>
                Histórico de saúde (fictício)
                <Textarea {...input("medical_history")} maxLength={2000} />
              </label>
              {!editing && (
                <Text fontSize="sm" color="gray.600">
                  A ficha não cria uma senha de acesso. As contas de
                  demonstração são provisionadas pelo seed.
                </Text>
              )}
              <Flex gap="3">
                <Button type="submit" colorPalette="blue" loading={busy}>
                  Salvar aluno
                </Button>
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => setShowForm(false)}
                >
                  Cancelar
                </Button>
              </Flex>
            </Stack>
          </form>
        </Box>
      )}
      {loading ? (
        <Text role="status">Carregando alunos…</Text>
      ) : students.length === 0 ? (
        <Box p="8" bg="white" borderRadius="lg">
          Nenhum aluno cadastrado.
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap="4">
          {students.map((student) => (
            <Box
              key={student.id}
              bg="white"
              p="6"
              borderRadius="lg"
              borderWidth="1px"
            >
              <Heading size="lg">{student.name}</Heading>
              <Text mt="2" color="gray.600">
                {student.goal || "Objetivo ainda não informado"}
              </Text>
              <Text fontSize="sm" mt="3">
                Altura: {student.height ?? "—"} cm · Peso:{" "}
                {student.weight ?? "—"} kg
              </Text>
              {student.birthdate && (
                <Text fontSize="sm">
                  Nascimento:{" "}
                  {student.birthdate
                    .slice(0, 10)
                    .split("-")
                    .reverse()
                    .join("/")}
                </Text>
              )}
              {student.emergency_contact_phone && (
                <Text fontSize="sm">
                  Emergência: {student.emergency_contact_phone}
                </Text>
              )}
              {student.medical_history && (
                <Text fontSize="sm" mt="2">
                  Histórico: {student.medical_history}
                </Text>
              )}
              {professor && (
                <Flex gap="3" mt="5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => edit(student)}
                  >
                    Editar
                  </Button>
                  <Button
                    colorPalette="red"
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={() => setDeleting(student)}
                  >
                    Excluir
                  </Button>
                </Flex>
              )}
            </Box>
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}
