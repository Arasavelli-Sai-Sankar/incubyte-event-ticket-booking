import apiClient from "./client";

export async function fetchEvents(params = {}) {
  const { data } = await apiClient.get("/events", { params });
  return data;
}

export async function searchEvents(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
  );
  const { data } = await apiClient.get("/events/search", { params: cleanParams });
  return data;
}

export async function fetchEventById(id) {
  const { data } = await apiClient.get(`/events/${id}`);
  return data;
}

export async function createEvent(payload) {
  const { data } = await apiClient.post("/events", payload);
  return data;
}

export async function updateEvent(id, payload) {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id) {
  const { data } = await apiClient.delete(`/events/${id}`);
  return data;
}

export async function addEventSeats(id, seats) {
  const { data } = await apiClient.post(`/events/${id}/add-seats`, { seats });
  return data;
}
