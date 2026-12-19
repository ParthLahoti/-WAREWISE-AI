import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "SmartWare — Smart Logistics & Warehouse",
  description: "Inventory, orders, warehouse map, reorder prediction and pick-path optimization.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <div className="flex flex-col md:flex-row min-h-screen">
            <Sidebar />
            <main className="flex-1 min-w-0 p-4 md:p-8">{children}</main>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
