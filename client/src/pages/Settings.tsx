import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings as SettingsIcon, Save, RefreshCw, Network, Server } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Settings() {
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
          {/* TCP/IP Configuration */}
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
                <Input defaultValue="192.168.1.100" className="font-mono bg-background/50 border-primary/20" />
              </div>
              <div className="space-y-2">
                <Label>Port</Label>
                <Input defaultValue="8080" className="font-mono bg-background/50 border-primary/20" />
              </div>
              <div className="space-y-2">
                <Label>Protocol</Label>
                <Select defaultValue="tcp">
                  <SelectTrigger className="bg-background/50 border-primary/20">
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
                <Switch defaultChecked />
              </div>
            </CardContent>
             <CardFooter className="justify-end gap-2">
                <Button variant="outline" size="sm">Test Ping</Button>
                <Button size="sm">Save Config</Button>
             </CardFooter>
          </Card>

          {/* CAN Configuration */}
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
                <Select defaultValue="can0">
                  <SelectTrigger className="bg-background/50 border-primary/20">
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
                <Select defaultValue="500k">
                  <SelectTrigger className="bg-background/50 border-primary/20">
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
                    <Switch id="term" />
                    <Label htmlFor="term" className="text-xs font-normal text-muted-foreground">Enable 120Ω Termination</Label>
                 </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end gap-2">
               <Button variant="outline" size="sm">Reset Controller</Button>
               <Button size="sm">Apply</Button>
            </CardFooter>
          </Card>

           {/* General Settings */}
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
                    <Switch />
                  </div>
                  <Separator />
                   <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Hex Display Mode</Label>
                      <p className="text-xs text-muted-foreground">Show values in Hexadecimal</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
                 <div className="space-y-4">
                   <div className="space-y-2">
                    <Label>Refresh Rate (ms)</Label>
                    <div className="flex items-center gap-4">
                       <Input type="number" defaultValue="100" className="w-24 font-mono bg-background/50" />
                       <span className="text-xs text-muted-foreground">Default: 100ms</span>
                    </div>
                  </div>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
