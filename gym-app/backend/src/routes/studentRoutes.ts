import "reflect-metadata";
import { container } from "tsyringe";
import { RegisterStudentUseCase } from "../modules/students/RegisterStudentUseCase";
import { visible } from "../shared/http/security";

import { Router } from "express";
import * as studentService from "../services/studentService";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const student = req.body.email
      ? container.resolve(RegisterStudentUseCase).execute(req.body)
      : await studentService.createStudent(req.body);
    res.status(201).json(student);
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const students = await studentService.getAllStudents();
    res.json(visible(res, students));
  } catch (error: unknown) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(req.params.id);
    if (student) {
      res.json(student);
    } else {
      res.status(404).send("Student not found");
    }
  } catch (error: unknown) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    res.json(student);
  } catch (error: unknown) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    await studentService.deleteStudent(req.params.id);
    res.status(204).send();
  } catch (error: unknown) {
    next(error);
  }
});

export default router;
