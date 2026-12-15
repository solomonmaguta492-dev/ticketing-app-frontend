import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

export async function getEvents({ category, search } = {}) {
  const snapshot = await getDocs(collection(db, "events"));
  let events = snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));

  if (category) {
    events = events.filter(
      (event) => event.category?.toLowerCase() === category.toLowerCase()
    );
  }

  if (search) {
    const query = search.toLowerCase();
    events = events.filter(
      (event) =>
        event.title?.toLowerCase().includes(query) ||
        event.venue?.toLowerCase().includes(query)
    );
  }

  return events;
}

export async function getEvent(eventId) {
  const snap = await getDoc(doc(db, "events", String(eventId)));
  if (!snap.exists()) {
    throw new Error("This event doesn't exist.");
  }
  return { id: snap.id, ...snap.data() };
}