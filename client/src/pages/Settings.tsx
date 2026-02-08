import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Network, Server } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import type { Settings as SettingsType } from "@shared/schema";

export default function Settings() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery<SettingsType>({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings");
      if (!res.ok) throw new Error("Failed to fetch settings");
      return res.json();
    },
  });

  const [form, setForm] = useState<Partial<SettingsType>>({});

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const mutation = useMutation({
    mutationFn: async (data: Partial<SettingsType>) => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Settings saved", description: "Configuration updated successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
    },
  });

  const handleSave = () => {
    const { id, ...data } = form as SettingsType;
    mutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6 max-w-4xl">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-2 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-primary" />
            SYSTEM CONFIGURATION
          </h1>
          <p className="text-muted-foreground mt-2 font-mono">
            Manage CAN bus parameters and TCP/IP server connection settings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/40 border-primary/20 backdrop-blur md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Server className="h-5 w-5" />
                TCP/IP SERVER
              </CardTitle>
              <CardDescription>Connection details for remote telemetry server</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Server IP Address</Label>
                <Input
                  data-testid="input-server-ip"
                  value={form.serverIp ?? ""}
                  onChange={(e) => setForm(f => ({ ...f, serverIp: e.target.value }))}
                  className="font-mono bg-background/50 border-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label>Port</Label>
                <Input
                  data-testid="input-server-port"
                  type="number"
                  value={form.serverPort ?? 8080}
                  onChange={(e) => setForm(f => ({ ...f, serverPort: parseInt(e.target.value) || 0 }))}
                  className="font-mono bg-background/50 border-primary/20"
                />
              </div>
              <div className="space-y-2">
                <Label>Protocol</Label>
                <Select value={form.protocol ?? "tcp"} onValueChange={(v) => setForm(f => ({ ...f, protocol: v }))}>
                  <SelectTrigger data-testid="select-protocol" className="bg-background/50 border-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tcp">TCP (Reliable)</SelectItem>
                    <SelectItem value="udp">UDP (Fast)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between py-2">
                <Label>Auto-Reconnect</Label>
                <Switch
                  data-testid="switch-auto-reconnect"
                  checked={form.autoReconnect ?? true}
                  onCheckedChange={(v) => setForm(f => ({ ...f, autoReconnect: v }))}
                />
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button data-testid="button-save-tcp" onClick={handleSave} size="sm" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save Config"}
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-card/40 border-primary/20 backdrop-blur md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Network className="h-5 w-5" />
                CAN INTERFACE
              </CardTitle>
              <CardDescription>Physical layer parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Interface ID</Label>
                <Select value={form.canInterface ?? "can0"} onValueChange={(v) => setForm(f => ({ ...f, canInterface: v }))}>
                  <SelectTrigger data-testid="select-can-interface" className="bg-background/50 border-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="can0">can0 (PCIe)</SelectItem>
                    <SelectItem value="can1">can1 (USB)</SelectItem>
                    <SelectItem value="vcan0">vcan0 (Virtual)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Baud Rate</Label>
                <Select value={form.baudRate ?? "500k"} onValueChange={(v) => setForm(f => ({ ...f, baudRate: v }))}>
                  <SelectTrigger data-testid="select-baud-rate" className="bg-background/50 border-primary/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="125k">125 kbps</SelectItem>
                    <SelectItem value="250k">250 kbps</SelectItem>
                    <SelectItem value="500k">500 kbps</SelectItem>
                    <SelectItem value="1m">1 Mbps</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Termination Resistor</Label>
                <div className="flex items-center space-x-2 border border-input rounded-md p-3 bg-background/50">
                  <Switch
                    data-testid="switch-termination"
                    checked={form.termination ?? false}
                    onCheckedChange={(v) => setForm(f => ({ ...f, termination: v }))}
                  />
                  <Label className="text-xs font-normal text-muted-foreground">Enable 120 Termination</Label>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
              <Button data-testid="button-save-can" onClick={handleSave} size="sm" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Apply"}
              </Button>
            </CardFooter>
          </Card>

          <Card className="bg-card/40 border-primary/20 backdrop-blur md:col-span-2">
            <CardHeader>
              <CardTitle>GLOBAL PREFERENCES</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Debug Logging</Label>
                    <p className="text-xs text-muted-foreground">Verbose output to console</p>
                  </div>
                  <Switch
                    data-testid="switch-debug"
                    checked={form.debugLogging ?? false}
                    onCheckedChange={(v) => setForm(f => ({ ...f, debugLogging: v }))}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Hex Display Mode</Label>
                    <p className="text-xs text-muted-foreground">Show values in Hexadecimal</p>
                  </div>
                  <Switch
                    data-testid="switch-hex"
                    checked={form.hexDisplay ?? true}
                    onCheckedChange={(v) => setForm(f => ({ ...f, hexDisplay: v }))}
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Refresh Rate (ms)</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      data-testid="input-refresh-rate"
                      type="number"
                      value={form.refreshRate ?? 100}
                      onChange={(e) => setForm(f => ({ ...f, refreshRate: parseInt(e.target.value) || 100 }))}
                      className="w-24 font-mono bg-background/50"
                    />
                    <span className="text-xs text-muted-foreground">Default: 100ms</span>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end">
              <Button data-testid="button-save-global" onClick={handleSave} size="sm" disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : "Save All"}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
