
import * as physicalAssessmentService from '../../src/services/physicalAssessmentService';
import * as physicalAssessmentDAO from '../../src/daos/physicalAssessmentDAO';
import { PhysicalAssessment } from '../../src/models/PhysicalAssessment';

jest.mock('../../src/daos/physicalAssessmentDAO');

describe('physicalAssessmentService', () => {
  const mockPhysicalAssessment: PhysicalAssessment = {
    id: '1',
    student_id: '1',
    date: new Date(),
  };

  it('should create a physical assessment', async () => {
    (physicalAssessmentDAO.createPhysicalAssessment as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const physicalAssessment = await physicalAssessmentService.createPhysicalAssessment({ student_id: '1', date: new Date() });
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
  });

  it('should get all physical assessments', async () => {
    (physicalAssessmentDAO.getAllPhysicalAssessments as jest.Mock).mockResolvedValue([mockPhysicalAssessment]);
    const physicalAssessments = await physicalAssessmentService.getAllPhysicalAssessments();
    expect(physicalAssessments).toEqual([mockPhysicalAssessment]);
  });

  it('should get a physical assessment by id', async () => {
    (physicalAssessmentDAO.getPhysicalAssessmentById as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const physicalAssessment = await physicalAssessmentService.getPhysicalAssessmentById('1');
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
  });

  it('should update a physical assessment', async () => {
    (physicalAssessmentDAO.updatePhysicalAssessment as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const physicalAssessment = await physicalAssessmentService.updatePhysicalAssessment('1', { notes: 'Test notes' });
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
  });

  it('should delete a physical assessment', async () => {
    (physicalAssessmentDAO.deletePhysicalAssessment as jest.Mock).mockResolvedValue(undefined);
    await expect(physicalAssessmentService.deletePhysicalAssessment('1')).resolves.toBeUndefined();
  });
});
