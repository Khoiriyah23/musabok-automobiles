export const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

// Staff leave the price empty when customers should ask
export const priceOrAsk = (amount: number | null) =>
  amount === null ? "Ask for the price" : naira(amount);