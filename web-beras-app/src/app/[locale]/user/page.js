import dynamic from "next/dynamic";
import { Suspense } from "react";
import Loading from "@/components/Loading";

const UserManagement = dynamic(
  () => import("@/components/user/UserManagement"),
  { loading: () => <Loading /> }
);

export default function UserPage() {
  return (
    <Suspense fallback={<Loading />}>
      <UserManagement />
    </Suspense>
  );
}
