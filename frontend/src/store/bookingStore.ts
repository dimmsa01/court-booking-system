import { create } from 'zustand';
import apiClient from '../api/client';
import type { Booking, TimeSlot } from '../types';

interface BookingState {
  slots: TimeSlot[];
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  fetchSlots: (courtId: number, date: string) => Promise<void>;
  fetchMyBookings: () => Promise<void>;
  createBooking: (slotId: number) => Promise<void>;
  confirmBooking: (bookingId: number) => Promise<void>;
  releaseBooking: (bookingId: number) => Promise<void>;
}

const normalizeStatus = (status?: string) => status?.toLowerCase() ?? '';

const normalizeSlot = (slot: TimeSlot): TimeSlot => ({
  ...slot,
  date: typeof slot.date === 'string' ? slot.date.split('T')[0] : slot.date,
  status: normalizeStatus(slot.status) as TimeSlot['status'],
});

const normalizeBooking = (booking: Booking): Booking => ({
  ...booking,
  status: normalizeStatus(booking.status),
});

export const useBookingStore = create<BookingState>((set) => ({
  slots: [],
  bookings: [],
  isLoading: false,
  error: null,

  fetchSlots: async (courtId, date) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.get('/slots', { params: { courtId, weekStart: date } });
      const slots = Array.isArray(res.data.data)
        ? res.data.data.map((slot: TimeSlot) => normalizeSlot(slot))
        : [];
      set({ slots, isLoading: false });
    } catch {
      set({ error: 'Ошибка загрузки слотов', isLoading: false });
    }
  },

  fetchMyBookings: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.get('/bookings/my');
      const bookings = Array.isArray(res.data.data)
        ? res.data.data.map((booking: Booking) => normalizeBooking(booking))
        : [];
      set({ bookings, isLoading: false });
    } catch {
      set({ error: 'Ошибка загрузки бронирований', isLoading: false });
    }
  },

  createBooking: async (slotId) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post('/bookings', { slotId });
      set({ isLoading: false });
    } catch {
      set({ error: 'Ошибка создания бронирования', isLoading: false });
    }
  },

  confirmBooking: async (bookingId) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.put(`/bookings/${bookingId}/confirm`);
      set({ isLoading: false });
    } catch {
      set({ error: 'Ошибка подтверждения', isLoading: false });
    }
  },

  releaseBooking: async (bookingId) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.put(`/bookings/${bookingId}/release`);
      set({ isLoading: false });
    } catch {
      set({ error: 'Ошибка отмены бронирования', isLoading: false });
    }
  },
}));
