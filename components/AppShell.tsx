import Head from "next/head";
import Link from "next/link";
import { ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
};

type AppShellProps = {
  title: string;
  description: string;
  eyebrow?: string;
  children: ReactNode;
};

const navItems: NavItem[] = [
  { href: "/", label: "메인" },
  { href: "/community", label: "커뮤니티" },
  { href: "/chat", label: "채팅" },
  { href: "/group", label: "그룹" },
  { href: "/ranking", label: "공부시간 랭킹" }
];

export default function AppShell({
  title,
  description,
  eyebrow = "Yeolpumta Social Study",
  children
}: AppShellProps) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
      </Head>

      <main className="min-h-screen bg-[#f6f4ef]">
        <section className="mx-auto min-h-screen max-w-6xl overflow-hidden bg-white shadow-[0_10px_40px_rgba(15,23,42,0.08)]">
          <header className="bg-slate-900 px-5 py-6 text-white sm:px-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-white/70">{eyebrow}</p>
                <h1 className="mt-2 text-3xl font-bold text-white">{title}</h1>
                <p className="mt-2 text-sm text-white/85">{description}</p>
              </div>

              <nav className="flex flex-wrap gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>

          <div className="bg-[#f6f4ef] px-4 py-5 sm:px-6">
            <div className="flex flex-col gap-4 border-b border-[#efe7dc] pb-0 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{eyebrow}</p>
              <h1 className="mt-2 text-3xl font-bold text-slate-800">{title}</h1>
              <p className="mt-2 text-sm text-slate-500">{description}</p>
            </div>
            </div>
            <div className="mt-6">{children}</div>
          </div>
        </section>
      </main>
    </>
  );
}
