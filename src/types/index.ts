
import type { Timestamp } from "firebase/firestore";

export type UserRole = "student" | "admin" | "hec" | "mess_manager";

export interface Member {
  uid: string;
  name: string;
  email: string;
  verified: boolean;
  role: UserRole;
  createdAt: Timestamp;
  emailNotifications?: boolean;
  rollNumber?: string;
  photoUrl?: string;
  mobileNumber?: string;
  profileLocked?: boolean;
  hall?: string;
}

export interface Complaint {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: Timestamp;
  category: string;
  urgency: 'Low' | 'Medium' | 'High';
  feedback?: {
    rating: number;
    comment: string;
  };
  hall?: string;
}

export interface MessBill {
    id: string;
    studentId: string;
    item: string;
    quantity?: number;
    date: Timestamp;
    price: number;
}

export interface ExtraItem {
  id: string;
  name: string;
  price: number;
  availableFrom: string; // HH:mm format
  availableTo: string; // HH:mm format
  date: Timestamp;
  hall: string;
  finished?: boolean;
}

export interface Facility {
  id: string;
  name: string;
  category: string;
  hall: string;
  status: 'Available' | 'In Use' | 'Under Maintenance';
  description?: string;
  imageUrl?: string;
  createdAt: Timestamp;
}

export interface Rental {
  id: string;
  facilityId: string;
  facilityName: string;
  studentId: string;
  studentName: string;
  hall: string;
  rentalDate: Timestamp;
  returnDate: Timestamp | null;
  status: 'Active' | 'Returned';
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorRole: UserRole;
  createdAt: Timestamp;
  targetScope: 'global' | 'role' | 'hall';
  targetRoles: UserRole[];
  targetHall: string | null;
}
