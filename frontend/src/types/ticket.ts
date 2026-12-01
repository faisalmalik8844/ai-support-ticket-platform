export type TicketCategory = 'Billing' | 'Technical' | 'Account' | 'General';

export type TicketPriority = 'Low' | 'Medium' | 'High';

export type TicketStatus = 'Open' | 'In Progress' | 'Waiting' | 'Resolved' | 'Closed';

export interface Ticket {
  id: number;
  subject: string;
  description: string;
  created_by: number;
  assigned_to: number | null;
  predicted_category: string | null;
  final_category: string | null;
  priority: TicketPriority;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface TicketHistory {
  id: number;
  ticket_id: number;
  changed_by: number;
  old_status: string | null;
  new_status: string | null;
  note: string | null;
  created_at: string;
}

export interface TicketCreatePayload {
  subject: string;
  description: string;
}

export interface TicketUpdatePayload {
  final_category?: TicketCategory;
  priority?: TicketPriority;
  status?: TicketStatus;
  assigned_to?: number | null;
  note?: string;
}

export interface CountItem {
  name: string;
  count: number;
}

export interface AnalyticsSummary {
  total_tickets: number;
  open_high_priority_tickets: number;
  tickets_by_status: CountItem[];
  tickets_by_category: CountItem[];
  tickets_by_priority: CountItem[];
}

export interface TicketTrendItem {
  date: string;
  count: number;
}
