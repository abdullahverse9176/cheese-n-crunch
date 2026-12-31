import { connection } from "next/server";
import { menu } from "./database";
import Store from "./store";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
export const metadata = {
  ...(process.env.STORE_URL
    ? {
        metadataBase: new URL(process.env.STORE_URL),
        openGraph: {
          siteName: "Cheese N Crunch",
          images: [
            {
              url: "/burger.webp",
              width: 1536,
              height: 1024,
              alt: "Crunch Zinger",
            },
          ],
        },
      }
    : {}),
  title: "Cheese N Crunch | Burgers, Pizza & More",
  description:
    "Explore crispy chicken burgers, cheesy pizzas, loaded fries and combo deals.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  return (
    <html lang="en">
      <body>
        <Store menu={await menu()} whatsapp={process.env.RESTAURANT_WHATSAPP}>
          {children}
        </Store>
      </body>
    </html>
  );
}
