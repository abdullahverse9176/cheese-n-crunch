"use client";
import { useBag } from "./store";
import Image from "next/image";

export function Food({
  id,
  hero = false,
  thumbnail = false,
}: {
  id: number;
  hero?: boolean;
  thumbnail?: boolean;
}) {
  const { profiles } = useBag();
  const { image, name } = profiles[id];
  return (
    <Image
      src={image}
      unoptimized={image.startsWith("/api/")}
      width={image === "/burger.webp" ? 1536 : 627}
      height={image === "/burger.webp" ? 1024 : 627}
      sizes={
        thumbnail
          ? "85px"
          : hero
            ? "(max-width: 760px) 90vw, (max-width: 1440px) 51vw, 720px"
            : "(max-width: 560px) 85vw, (max-width: 950px) 44vw, 390px"
      }
      fetchPriority={hero ? "high" : undefined}
      loading={hero ? "eager" : "lazy"}
      alt={name}
    />
  );
}
