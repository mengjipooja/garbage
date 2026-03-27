export interface Complaint {
  id: string;
  userName: string;
  image: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  timestamp: string;
}

export interface Stats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
}
