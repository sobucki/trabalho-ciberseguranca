
import * as studentService from '../../src/services/studentService';
import * as studentDAO from '../../src/daos/studentDAO';
import { Student } from '../../src/models/Student';

jest.mock('../../src/daos/studentDAO');

describe('studentService', () => {
  const mockStudent: Student = {
    id: '1',
    user_id: '1',
    name: 'Test Student',
  };

  it('should create a student', async () => {
    (studentDAO.createStudent as jest.Mock).mockResolvedValue(mockStudent);
    const student = await studentService.createStudent({ user_id: '1', name: 'Test Student' });
    expect(student).toEqual(mockStudent);
  });

  it('should get all students', async () => {
    (studentDAO.getAllStudents as jest.Mock).mockResolvedValue([mockStudent]);
    const students = await studentService.getAllStudents();
    expect(students).toEqual([mockStudent]);
  });

  it('should get a student by id', async () => {
    (studentDAO.getStudentById as jest.Mock).mockResolvedValue(mockStudent);
    const student = await studentService.getStudentById('1');
    expect(student).toEqual(mockStudent);
  });

  it('should update a student', async () => {
    (studentDAO.updateStudent as jest.Mock).mockResolvedValue(mockStudent);
    const student = await studentService.updateStudent('1', { name: 'Updated Student' });
    expect(student).toEqual(mockStudent);
  });

  it('should delete a student', async () => {
    (studentDAO.deleteStudent as jest.Mock).mockResolvedValue(undefined);
    await expect(studentService.deleteStudent('1')).resolves.toBeUndefined();
  });
});
