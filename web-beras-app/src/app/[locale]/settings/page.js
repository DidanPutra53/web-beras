import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";

const Pengaturan = dynamic(
  () => import("@/components/pengaturan/Pengaturan"),
  { loading: () => <Loading /> }
);

export default function PengaturanPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Pengaturan />
    </Suspense>
  );
}
