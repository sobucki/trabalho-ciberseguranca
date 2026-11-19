
import * as eventParticipantDAO from '../daos/eventParticipantDAO';
import { EventParticipant } from '../models/EventParticipant';

export const createEventParticipant = (eventParticipant: Omit<EventParticipant, 'id'>): Promise<EventParticipant> => eventParticipantDAO.createEventParticipant(eventParticipant);
export const getAllEventParticipants = (): Promise<EventParticipant[]> => eventParticipantDAO.getAllEventParticipants();
export const getEventParticipantById = (id: string): Promise<EventParticipant | null> => eventParticipantDAO.getEventParticipantById(id);
export const updateEventParticipant = (id: string, eventParticipant: Partial<EventParticipant>): Promise<EventParticipant> => eventParticipantDAO.updateEventParticipant(id, eventParticipant);
export const deleteEventParticipant = (id: string): Promise<void> => eventParticipantDAO.deleteEventParticipant(id);
