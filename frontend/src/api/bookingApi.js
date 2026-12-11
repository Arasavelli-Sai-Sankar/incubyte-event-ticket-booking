import apiClient from "./client";

export async function bookTickets(eventId, tickets) {
  const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
  return data;
}

export async function fetchMyBookings() {
  const { data } = await apiClient.get("/bookings/me");
  return data;
}

export async function fetchBookingById(bookingId) {
  const { data } = await apiClient.get(`/bookings/${bookingId}`);
  return data;
}

export async function cancelBooking(bookingId) {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
  return data;
}

export async function fetchAdminStats() {
  const { data } = await apiClient.get("/bookings/admin/stats");
  return data;
}
