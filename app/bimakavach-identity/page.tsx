import type { Metadata } from "next";
import PasswordGate from "@/components/PasswordGate";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: `BimaKavach Identity - ${SITE.name}`,
  description:
    "A self-serve insurance broker needs a brand people trust at checkout. BimaKavach has built one from India's own history of ornamentation, beauty and aesthetic identity.",
  robots: { index: false }, // gated case study
};

export default function BimakavachIdentityPage() {
  return (
    <PasswordGate project="BimaKavach Identity" password="bkt4" content="identity" />
  );
}
