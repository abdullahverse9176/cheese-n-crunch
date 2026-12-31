import Image from "next/image";
import { comboFor, items } from "./catalog";

export function Food({
  id,
  hero = false,
  thumbnail = false,
}: {
  id: number;
  hero?: boolean;
  thumbnail?: boolean;
}) {
  const image = comboFor(id)?.parts[0] ?? id;
  return (
    <Image
      src={image === 0 ? "/burger.webp" : "/food" + (image - 1) + ".webp"}
      width={image === 0 ? 1536 : 627}
      height={image === 0 ? 1024 : 627}
      sizes={
        thumbnail
          ? "85px"
          : hero
            ? "(max-width: 760px) 90vw, (max-width: 1440px) 51vw, 720px"
            : "(max-width: 560px) 85vw, (max-width: 950px) 44vw, 390px"
      }
      fetchPriority={hero ? "high" : undefined}
      loading={hero ? "eager" : "lazy"}
      alt={items[image][0]}
    />
  );
}
