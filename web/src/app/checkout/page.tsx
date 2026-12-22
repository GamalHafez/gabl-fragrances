import { Checkout } from "@/views/checkout/Checkout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return <Checkout />;
}
