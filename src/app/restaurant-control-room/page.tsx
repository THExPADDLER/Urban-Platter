import { Suspense } from "react";
import { StaffLoginForm } from "@/components/restaurant/staff-login-form";

export default function RestaurantControlRoomPage() {
  return (
    <Suspense>
      <StaffLoginForm />
    </Suspense>
  );
}
