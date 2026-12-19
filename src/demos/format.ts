export const formatPrice = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
