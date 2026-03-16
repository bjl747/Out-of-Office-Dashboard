export interface Task {
  id?: string;
  name: string;
  salesforceLink: string;
  availabilityDate: string;
  isSubmittedOut: boolean;
  notes: string;
  talkedTo: boolean;
  submitted: boolean;
  placed: boolean;
  completed: boolean;
  coverageNotes: string;
  createdAt: number;
}
