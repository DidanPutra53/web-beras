// app/jenisberas/page.js
import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";
const JenisBeras = dynamic(() => import("@/components/jenis-beras/JenisBeras"), {
  loading: () => <Loading />,
});

export default function JenisBerasPage() {
  return (
      <Suspense fallback={<Loading />}>
        <JenisBeras />
      </Suspense>
  );
}

