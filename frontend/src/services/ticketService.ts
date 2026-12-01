import api from './api';
import {
  Ticket,
  TicketCreatePayload,
  TicketUpdatePayload,
  TicketHistory,
  AnalyticsSummary,
  TicketTrendItem,
} from '../types/ticket';

export interface TicketFilterParams {
  skip?: number;
  limit?: number;
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
}

export const ticketService = {
  getTickets: async (params?: TicketFilterParams): Promise<Ticket[]> => {
    const response = await api.get<Ticket[]>('/tickets/', { params });
    return response.data;
  },

  getTicketById: async (id: number): Promise<Ticket> => {
    const response = await api.get<Ticket>(`/tickets/${id}`);
    return response.data;
  },

  createTicket: async (payload: TicketCreatePayload): Promise<Ticket> => {
    const response = await api.post<Ticket>('/tickets/', payload);
    return response.data;
  },

  updateTicket: async (id: number, payload: TicketUpdatePayload): Promise<Ticket> => {
    const response = await api.patch<Ticket>(`/tickets/${id}`, payload);
    return response.data;
  },

  deleteTicket: async (id: number): Promise<{ message: string; ticket_id: number }> => {
    const response = await api.delete<{ message: string; ticket_id: number }>(`/tickets/${id}`);
    return response.data;
  },

  getTicketHistory: async (id: number): Promise<TicketHistory[]> => {
    const response = await api.get<TicketHistory[]>(`/tickets/${id}/history`);
    return response.data;
  },

  classifyTicket: async (subject: string, description: string): Promise<{ predicted_category: string }> => {
    const response = await api.post<{ predicted_category: string }>('/ml/classify', {
      subject,
      description,
    });
    return response.data;
  },

  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    const response = await api.get<AnalyticsSummary>('/analytics/summary');
    return response.data;
  },

  getAnalyticsTrends: async (days: number = 7): Promise<{ trends: TicketTrendItem[] }> => {
    const response = await api.get<{ trends: TicketTrendItem[] }>('/analytics/trends', {
      params: { days },
    });
    return response.data;
  },
};
