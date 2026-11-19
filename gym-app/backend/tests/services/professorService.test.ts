
import * as professorService from '../../src/services/professorService';
import * as professorDAO from '../../src/daos/professorDAO';
import { Professor } from '../../src/models/Professor';

jest.mock('../../src/daos/professorDAO');

describe('professorService', () => {
  const mockProfessor: Professor = {
    id: '1',
    user_id: '1',
    cref_number: '123456',
    phone: '1234567890',
  };

  it('should create a professor', async () => {
    (professorDAO.createProfessor as jest.Mock).mockResolvedValue(mockProfessor);
    const professor = await professorService.createProfessor({ user_id: '1', cref_number: '123456', phone: '1234567890' });
    expect(professor).toEqual(mockProfessor);
  });

  it('should get all professors', async () => {
    (professorDAO.getAllProfessors as jest.Mock).mockResolvedValue([mockProfessor]);
    const professors = await professorService.getAllProfessors();
    expect(professors).toEqual([mockProfessor]);
  });

  it('should get a professor by id', async () => {
    (professorDAO.getProfessorById as jest.Mock).mockResolvedValue(mockProfessor);
    const professor = await professorService.getProfessorById('1');
    expect(professor).toEqual(mockProfessor);
  });

  it('should update a professor', async () => {
    (professorDAO.updateProfessor as jest.Mock).mockResolvedValue(mockProfessor);
    const professor = await professorService.updateProfessor('1', { phone: '0987654321' });
    expect(professor).toEqual(mockProfessor);
  });

  it('should delete a professor', async () => {
    (professorDAO.deleteProfessor as jest.Mock).mockResolvedValue(undefined);
    await expect(professorService.deleteProfessor('1')).resolves.toBeUndefined();
  });
});
