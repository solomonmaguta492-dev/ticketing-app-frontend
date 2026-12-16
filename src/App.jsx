
import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import BookEvent from "./pages/BookEvent";
import MyBookings from "./pages/MyBookings";
import AdminEvents from "./pages/AdminEvents";
import AdminEventForm from "./pages/AdminEventForm";
import NotFound from "./pages/NotFound";


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events/:eventId" element={<EventDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />


        {/* Pages that need a logged-in user */}
        <Route
          path="events/:eventId/book"
          element={
            <ProtectedRoute>

              <BookEvent />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* Admin-only pages */}
        <Route
          path="admin/events"
          element={
            <ProtectedRoute adminOnly>
              <AdminEvents />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/events/new"
          element={
            <ProtectedRoute adminOnly>
              <AdminEventForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/events/:eventId/edit"
          element={
            <ProtectedRoute adminOnly>
              <AdminEventForm />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}