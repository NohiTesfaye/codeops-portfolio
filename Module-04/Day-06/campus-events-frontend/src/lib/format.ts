export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { timeStyle: "short" });
