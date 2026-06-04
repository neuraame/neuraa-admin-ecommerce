// Shared types for the admin-neuraa panel

export interface Banner {
  id: string;
  slot: number;
  imageUrl: string;
  heading1?: string;
  heading2?: string;
  heading3?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  requirement: string;
  status: string;
  createdAt: string;
}
