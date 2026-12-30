import Store from "./store";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/dm-sans/index.css";
import "./style.css";
export const metadata = {
  title: "Cheese N Crunch | Burgers, Pizza & More",
  description:
    "Explore crispy chicken burgers, cheesy pizzas, loaded fries and combo deals.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Store whatsapp={process.env.RESTAURANT_WHATSAPP}>{children}</Store>
      </body>
    </html>
  );
}
