
import * as studentDAO from '../daos/studentDAO';
import { Student } from '../models/Student';

export const createStudent = (student: Omit<Student, 'id'>): Promise<Student> => studentDAO.createStudent(student);
export const getAllStudents = (): Promise<Student[]> => studentDAO.getAllStudents();
export const getStudentById = (id: string): Promise<Student | null> => studentDAO.getStudentById(id);
export const updateStudent = (id: string, student: Partial<Student>): Promise<Student> => studentDAO.updateStudent(id, student);
export const deleteStudent = (id: string): Promise<void> => studentDAO.deleteStudent(id);
