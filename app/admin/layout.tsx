import Shell from "./shell";
import "./admin.css";
export const metadata = {
  title: "Dashboard | Cheese N Crunch",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
