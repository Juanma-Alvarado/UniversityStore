import { Suspense } from "react";
import { BackLink, PanelSkeleton } from "@/components/store/panel-bits";
import { StoreProfileForm } from "@/components/store/profile-form";
import { requireStore } from "@/lib/store";

export const metadata = { title: "Perfil de mi tienda" };

export default function StoreProfilePage() {
  return (
    <>
      <BackLink href="/tienda">Mi tienda</BackLink>
      <h1 className="page-title mb-8">
        Perfil de tu <span className="text-primary">tienda</span>
      </h1>
      <Suspense fallback={<PanelSkeleton />}>
        <Profile />
      </Suspense>
    </>
  );
}

async function Profile() {
  const { store } = await requireStore("/tienda/perfil");
  return <StoreProfileForm store={store} />;
}
