import 'reflect-metadata';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import './shared/container';
import userRoutes from './routes/userRoutes';
import professorRoutes from './routes/professorRoutes';
import studentRoutes from './routes/studentRoutes';
import eventRoutes from './routes/eventRoutes';
import eventParticipantRoutes from './routes/eventParticipantRoutes';
import physicalAssessmentRoutes from './routes/physicalAssessmentRoutes';
import trainingRoutes from './routes/trainingRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/users', userRoutes);
app.use('/api/professors', professorRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/event-participants', eventParticipantRoutes);
app.use('/api/physical-assessments', physicalAssessmentRoutes);
app.use('/api/trainings', trainingRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});