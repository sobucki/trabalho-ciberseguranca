
import * as eventDAO from '../daos/eventDAO';
import { Event } from '../models/Event';

export const createEvent = (event: Omit<Event, 'id'>): Promise<Event> => eventDAO.createEvent(event);
export const getAllEvents = (): Promise<Event[]> => eventDAO.getAllEvents();
export const getEventById = (id: string): Promise<Event | null> => eventDAO.getEventById(id);
export const updateEvent = (id: string, event: Partial<Event>): Promise<Event> => eventDAO.updateEvent(id, event);
export const deleteEvent = (id: string): Promise<void> => eventDAO.deleteEvent(id);
