import type { Metadata } from "next";
import PasswordGate from "@/components/PasswordGate";
import { SITE } from "@/data/site";

// The earlier, horizontal version of the Identity case study, kept to compare; never indexed.
export const metadata: Metadata = {
  title: `BimaKavach Identity (horizontal) - ${SITE.name}`,
  robots: { index: false, follow: false },
};

export default function BimakavachIdentityHorizontalPage() {
  return <PasswordGate project="BimaKavach Identity" password="bkt4" content="identityHorizontal" />;
}
