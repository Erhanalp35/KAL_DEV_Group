import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Rightbar from "./Rightbar";

type Props = {
  children: React.ReactNode;
};

export default function Layout({
  children,
}: Props) {
  return (
    <div className="flex h-screen bg-[#0F1117]">

      <Sidebar />

      <div className="flex flex-col flex-1">

        <Navbar />

        <main className="flex-1 overflow-auto p-8">

          {children}

        </main>

      </div>

      <Rightbar />

    </div>
  );
}