// components/ClientLayout.js
'use client'
import ProtectedRoute from "@/components/ProtectedRoute"; // Import komponen ProtectedRoute

export default function ClientLayout({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}