import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCustomer } from "@/modules/customers/data";
import { CustomerDetail } from "./customer-detail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const customer = getCustomer(id);
  return { title: customer ? customer.name : "Customer" };
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const customer = getCustomer(id);
  if (!customer) notFound();
  return <CustomerDetail customer={customer} />;
}
