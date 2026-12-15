import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll } from "vitest";
import { cleanup } from "@testing-library/react";
import { server } from "../mocks/server";
import { resetMockBookings, resetMockUsers } from "../mocks/handlers";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterEach(() => {
  server.resetHandlers();
  resetMockUsers();
  resetMockBookings();
  cleanup();
  localStorage.clear();
});

afterAll(() => server.close());