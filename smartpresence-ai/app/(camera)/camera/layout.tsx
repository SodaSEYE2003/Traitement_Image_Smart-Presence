import type { Metadata } from "next";

import { CameraLayout } from "@/components/layout/camera-layout";

export const metadata: Metadata = {
  title: {
    default: "Caméra · Smart Presence AI",
    template: "%s · Caméra",
  },
};

export default function CameraSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CameraLayout>{children}</CameraLayout>;
}
