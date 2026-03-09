import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";

const KalkulatorPage = dynamic(
  () => import("@/components/kalkulator/KalkulatorPage"),
  { loading: () => <Loading /> }
);

export default function Kalkulator() {
  return (
    <Suspense fallback={<Loading />}>
      <KalkulatorPage />
    </Suspense>
  );
}
