export const statuses = {
  waiting: "Waiting for deposit",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

export type Booking = {
  id: string;
  reference: number;
  car_id: string;
  customer_name: string;
  customer_phone: string;
  pickup: string; // like 2027-01-05
  days: number;
  return_date: string;
  with_driver: boolean;
  price: number;
  deposit: number;
  status: keyof typeof statuses;
  notes: string;
  created_at: string;
};

// Today's date in Nigeria, like 2027-01-05
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });

export const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
  });