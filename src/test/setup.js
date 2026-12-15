import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "../mocks/server";
import { resetMockBookings, resetMockUsers } from "../mocks/handlers";

// In-memory mock data matching your existing tests
export const mockEvents = [
  {
    id: "1",
    title: "Nairobi Jazz Night",
    description: "An evening of live jazz.",
    venue: "Alliance Française",
    category: "Music",
    date: "2026-12-20T19:00:00",
    price: "1500.00",
    total_tickets: 100,
    tickets_left: 58,
    image_url: null,
  },
  {
    id: "2",
    title: "Afrobeats Live",
    description: "High energy Afrobeats.",
    venue: "Carnivore Grounds",
    category: "Music",
    date: "2026-12-22T20:00:00",
    price: "2000.00",
    total_tickets: 200,
    tickets_left: 120,
    image_url: null,
  },
  {
    id: "3",
    title: "Sold Out Concert",
    description: "No tickets left.",
    venue: "KICC",
    category: "Music",
    date: "2026-12-25T18:00:00",
    price: "1000.00",
    total_tickets: 50,
    tickets_left: 0,
    image_url: null,
  },
  {
    id: "4",
    title: "Laugh Festival",
    description: "Stand-up comedy night.",
    venue: "Kenya National Theatre",
    category: "Comedy",
    date: "2026-12-27T19:30:00",
    price: "1200.00",
    total_tickets: 150,
    tickets_left: 45,
    image_url: null,
  },
  {
    id: "5",
    title: "Rugby Sevens Watch Party",
    description: "Live screening and drinks.",
    venue: "RFUEA Grounds",
    category: "Sports",
    date: "2026-12-28T14:00:00",
    price: "500.00",
    total_tickets: 300,
    tickets_left: 200,
    image_url: null,
  },
];

const mockUsersByToken = {
  "mock-token-1": { uid: "1", name: "TiketiHub Admin", email: "admin@tiketihub.co.ke", role: "admin" },
  "mock-token-2": { uid: "2", name: "Jane Wanjiku", email: "jane@example.com", role: "user" },
};

let authListeners = [];
let currentUser = null;

function notifyAuth(user) {
  currentUser = user;
  authListeners.forEach((cb) => cb(user));
}

vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(() => ({})),
  GoogleAuthProvider: vi.fn(),
  onAuthStateChanged: vi.fn((_auth, callback) => {
    authListeners.push(callback);
    const savedToken = localStorage.getItem("token");
    if (savedToken && mockUsersByToken[savedToken]) {
      setTimeout(() => callback(mockUsersByToken[savedToken]), 0);
    } else {
      if (savedToken) localStorage.removeItem("token");
      callback(null);
    }
    return () => {
      authListeners = authListeners.filter((fn) => fn !== callback);
    };
  }),
  signInWithEmailAndPassword: vi.fn(async (_auth, email, password) => {
    if (email === "jane@example.com" && password === "secret123") {
      localStorage.setItem("token", "mock-token-2");
      notifyAuth(mockUsersByToken["mock-token-2"]);
      return { user: mockUsersByToken["mock-token-2"] };
    }
    if (email === "admin@tiketihub.co.ke" && password === "admin123") {
      localStorage.setItem("token", "mock-token-1");
      notifyAuth(mockUsersByToken["mock-token-1"]);
      return { user: mockUsersByToken["mock-token-1"] };
    }
    const err = new Error("Firebase: Error (auth/invalid-credential).");
    err.code = "auth/invalid-credential";
    throw err;
  }),
  createUserWithEmailAndPassword: vi.fn(async (_auth, email) => {
    if (email === "jane@example.com") {
      const err = new Error("Firebase: Error (auth/email-already-in-use).");
      err.code = "auth/email-already-in-use";
      throw err;
    }
    const newUser = { uid: "3", name: "Amina Otieno", email, role: "user" };
    localStorage.setItem("token", "mock-token-3");
    mockUsersByToken["mock-token-3"] = newUser;
    notifyAuth(newUser);
    return { user: newUser };
  }),
  signInWithPopup: vi.fn(async () => {
    localStorage.setItem("token", "mock-token-2");
    notifyAuth(mockUsersByToken["mock-token-2"]);
    return { user: mockUsersByToken["mock-token-2"] };
  }),
  updateProfile: vi.fn(async () => {}),
  signOut: vi.fn(async () => {
    localStorage.removeItem("token");
    notifyAuth(null);
  }),
}));

vi.mock("firebase/firestore", () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn((_db, name) => ({ name })),
  doc: vi.fn((_db, colName, id) => ({ colName, id: String(id) })),
  getDocs: vi.fn(async (colRef) => {
    if (colRef.name === "events") {
      return {
        docs: mockEvents.map((ev) => ({
          id: ev.id,
          data: () => ev,
        })),
      };
    }
    return { docs: [] };
  }),
  getDoc: vi.fn(async (docRef) => {
    if (docRef.colName === "users") {
      const found = Object.values(mockUsersByToken).find((u) => u.uid === docRef.id);
      return {
        exists: () => Boolean(found),
        id: docRef.id,
        data: () => found || {},
      };
    }
    if (docRef.colName === "events") {
      const found = mockEvents.find((e) => String(e.id) === String(docRef.id));
      return {
        exists: () => Boolean(found),
        id: docRef.id,
        data: () => found || {},
      };
    }
    return { exists: () => false, data: () => ({}) };
  }),
  setDoc: vi.fn(async () => {}),
}));

beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }));

afterEach(() => {
  server.resetHandlers();
  resetMockUsers();
  resetMockBookings();
  cleanup();
  localStorage.clear();
  authListeners = [];
  currentUser = null;
});

afterAll(() => server.close());