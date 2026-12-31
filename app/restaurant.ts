export const phone =
  process.env.RESTAURANT_PHONE?.trim() ||
  process.env.RESTAURANT_WHATSAPP?.trim() ||
  "+92 311 0992288";
export const whatsapp = (process.env.RESTAURANT_WHATSAPP || phone)
  .replace(/[+ ()-]/g, "")
  .replace(/^03(?=\d{9}$)/, "923");
