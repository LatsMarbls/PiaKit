import type { Metadata } from "next";
import { CustomersIndex } from "./customers-index";

export const metadata: Metadata = {
  title: "Customers",
};

export default function Page() {
  return <CustomersIndex />;
}
