import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrangeurLanding } from "@/components/arrangeur-landing";
import { creatorProfileOf, currentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "TrouveTaprod · Pour les arrangeurs",
  description: "Tu as 30 secondes pour trouver un artiste pour ta prod et la vendre.",
};

export default async function Page() {
  const u = await currentUser();
  // Un arrangeur déjà inscrit n'a rien à faire ici : il retourne à son espace.
  if (u && (await creatorProfileOf(u.id))) redirect("/studio");
  return <ArrangeurLanding loggedIn={!!u} />;
}
