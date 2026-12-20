import { CalendarEventType, MovieGenre } from "./enums";

/** Type navigation item */
export type NavItem = {
  name: string;
  path: string;
};

export type PageItem = {
  key: string;
  name: string;
};

/** Interface user data */
export interface UserData {
  _id: string;
  fullName: string;
  login: string;
  email?: string;
  hiddenPage: string[];
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface LoginData {
  login: string;
  password: string;
}

export interface RegistrationData {
  login: string;
  password: string;
  fullName: string;
}

export interface ProfileFormData {
  fullName: string;
  email: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface BankFormData {
  _id?: string;
  date: string;
  expected: string;
  received: string;
  rate?: number;
}

export interface CalendarEventFormData {
  _id?: string;
  startDate: string;
  endDate: string;
  description: string;
  type: CalendarEventType;
  isRecurring: boolean;
}

export interface MovieFormData {
  _id?: string;
  title: string;
  genre: MovieGenre;
  rating?: string;
  notWatched: boolean;
  isSeries: boolean;
  favorite?: boolean;
}

export type PostUser = {
  _id: string;
  fullName: string;
  login: string;
};

export type PostComment = {
  _id: string;
  text: string;
  user: PostUser;
  createdAt: string;
};

export type PostItem = {
  _id: string;
  title: string;
  text: string;
  user: PostUser;
  comments?: PostComment[];
  createdAt: string;
  updatedAt: string;
  __v: number;
};
