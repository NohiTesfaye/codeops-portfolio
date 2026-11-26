import { CampusEvent, EventSession } from '../event.types';

export const SEED_EVENTS: CampusEvent[] = [
  { id: 'evt-101', title: 'Hackathon 2026', description: '24-hour campus coding challenge.', location: 'Main Hall', eventDate: '2026-12-05T09:00:00.000Z', category: 'technology', isPublished: true, organizerId: 'user-10' },
  { id: 'evt-102', title: 'Career Fair', description: 'Meet employers and recruiters.', location: 'Main Auditorium', eventDate: '2026-12-12T10:00:00.000Z', category: 'career', isPublished: true, organizerId: 'user-20' },
  { id: 'evt-103', title: 'Inter-College Football Cup', description: 'Friendly football tournament.', location: 'Sports Ground', eventDate: '2026-10-20T14:00:00.000Z', category: 'sports', isPublished: true, organizerId: 'user-10' },
  { id: 'evt-104', title: 'AI & Machine Learning Talk', description: 'Guest lecture on applied ML.', location: 'Engineering Block, Room 1', eventDate: '2027-01-15T11:00:00.000Z', category: 'technology', isPublished: false, organizerId: 'user-20' },
  { id: 'evt-105', title: 'Cultural Night', description: 'Music, dance and food from many cultures.', location: 'Main Hall', eventDate: '2026-11-30T18:00:00.000Z', category: 'culture', isPublished: true, organizerId: 'user-10' },
  { id: 'evt-106', title: 'Photography Workshop', description: 'Learn composition and editing.', location: 'Arts Building', eventDate: '2026-09-10T13:00:00.000Z', category: 'arts', isPublished: true, organizerId: 'user-20' },
  { id: 'evt-107', title: 'Startup Pitch Day', description: 'Students pitch ideas to investors.', location: 'Business School', eventDate: '2027-02-03T09:30:00.000Z', category: 'career', isPublished: false, organizerId: 'user-10' },
  { id: 'evt-108', title: 'Cloud Computing Bootcamp', description: 'Hands-on cloud basics.', location: 'Engineering Block, Room 2', eventDate: '2026-11-20T09:00:00.000Z', category: 'technology', isPublished: true, organizerId: 'user-20' },
];

export const SEED_SESSIONS: EventSession[] = [
  { id: 'ses-201', eventId: 'evt-101', title: 'Opening & Team Formation', startsAt: '2026-12-05T09:00:00.000Z', endsAt: '2026-12-05T10:00:00.000Z', room: 'Main Hall' },
  { id: 'ses-202', eventId: 'evt-101', title: 'Mentor Check-in', startsAt: '2026-12-05T15:00:00.000Z', endsAt: '2026-12-05T16:00:00.000Z', room: 'Lab 3' },
  { id: 'ses-203', eventId: 'evt-101', title: 'Final Demos', startsAt: '2026-12-06T09:00:00.000Z', endsAt: '2026-12-06T11:00:00.000Z', room: 'Main Hall' },
  { id: 'ses-204', eventId: 'evt-102', title: 'Employer Booths', startsAt: '2026-12-12T10:00:00.000Z', endsAt: '2026-12-12T13:00:00.000Z', room: 'Main Auditorium' },
  { id: 'ses-205', eventId: 'evt-102', title: 'CV Clinic', startsAt: '2026-12-12T14:00:00.000Z', endsAt: '2026-12-12T15:30:00.000Z', room: 'Room 12' },
];
