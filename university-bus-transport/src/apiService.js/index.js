
const API_URL = "http://localhost:5000/api";

export const api = {
  getBuses: async () => {
    const response = await fetch(`${API_URL}/buses`);
    if (!response.ok) throw new Error("Buses load nahi hui");
    return response.json();
  },

  getDrivers: async () => {
    const response = await fetch(`${API_URL}/drivers`);
    if (!response.ok) throw new Error("Drivers load nahi hue");
    return response.json();
  },

  getDocuments: async () => {
    const response = await fetch(`${API_URL}/documents`);
    if (!response.ok) throw new Error("Documents load nahi hue");
    return response.json();
  },
};
