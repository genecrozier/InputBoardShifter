import { Link, useLocation } from "wouter";
import { Activity, Cpu, Settings as SettingsIcon, Radio, Zap, Server } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/input-board-data", label: "Input Board Data", icon: Cpu },
    { href: "/statistics", label: "Statistics", icon: Activity },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  return (
    <div className="w-64 border-r border-border bg-card/50 backdrop-blur flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2 text-primary">
          <Zap className="h-6 w-6" />
          <h1 className="text-xl font-bold tracking-wider">CTRL_SYS</h1>
        </div>
        <p className="text-xs text-muted-foreground mt-1 font-mono">V.2.0.4 BUILD 892</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 cursor-pointer group uppercase tracking-wide",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,255,255,0.1)]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
                )}
              >
                <Icon className={cn("h-4 w-4", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                {link.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Server className="h-3 w-3" />
              <span>TCP/IP</span>
            </div>
            <span className="text-green-500">CONNECTED</span>
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Radio className="h-3 w-3" />
              <span>CAN BUS</span>
            </div>
            <span className="text-yellow-500 animate-pulse">ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
