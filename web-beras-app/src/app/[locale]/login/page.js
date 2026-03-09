import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";

const Login = dynamic(() => import("@/components/Login"), {
  loading: () => <Loading />,
});

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Login />
    </Suspense>
  );
}