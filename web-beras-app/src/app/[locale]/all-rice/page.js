// app/semuaberas/page.js
import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";

const SemuaBeras = dynamic(() => import("@/components/semua-beras/semuaberas"), {
  loading: () => <Loading />,
});

export default function SemuaBerasPage() {
  return (

      <Suspense fallback={<Loading />}>
        <SemuaBeras />
      </Suspense>

  );
}

