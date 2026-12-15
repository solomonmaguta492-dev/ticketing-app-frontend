import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import EventDetails from "./pages/EventDetails";
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events/:eventId" element={<EventDetails />} />

        {/* Placeholder pages that Bhakita and Korir replace with the real ones */}
        <Route path="login" element={<ComingSoon title="Log in" owner="Bhakita" />} />
        <Route path="register" element={<ComingSoon title="Create an account" owner="Bhakita" />} />
        <Route path="events/:eventId/book" element={<ComingSoon title="Book tickets" owner="Korir" />} />
        <Route path="my-bookings" element={<ComingSoon title="My bookings" owner="Korir" />} />
        <Route path="admin/events/new" element={<ComingSoon title="Create an event" owner="Korir" />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}