export type Prereq = string | { all: Prereq[] } | { any: Prereq[] };

export interface Course {
  id: string;
  title: string;
  credits: number;
  description: string;
  prereq?: Prereq;
}

export interface Meeting {
  days: string[];
  start: string; // "13:30"
  end: string;
  startDate: string; // "2027-01-13"
  endDate: string;
}

export interface Section {
  courseId: string; // "EECS 281"
  classNbr: string;
  section: string;
  type: string; // LEC, LAB, DIS, REC, SEM, ...
  title: string;
  minCredits: number;
  maxCredits: number;
  meetings: Meeting[]; // empty means no set time
}

export interface TermData {
  term: string;
  sections: Section[];
}

export interface StudentRecord {
  completed: { courseId: string; grade: string; credits: number; term: string }[];
  inProgress: string[];
  programs: string[];
}

export type Requirement =
  | { type: "all"; name: string; courses: string[] }
  | { type: "pick"; name: string; count: number; courses: string[] }
  | { type: "credits"; name: string; credits: number; courses: string[] };

export interface Program {
  id: string;
  name: string;
  requirements: Requirement[];
}