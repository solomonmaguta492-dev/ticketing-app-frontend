export function formatPrice(price) {
  const amount = Number(price);
  if (!amount) return "Free";
  return `KES ${amount.toLocaleString("en-KE")}`;
}

export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString("en-KE", {
    hour: "numeric",
    minute: "2-digit",
  });
}