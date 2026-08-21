import { Settings, Bell, Globe, Shield, Palette, Database } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const SETTINGS_SECTIONS = [
  {
    icon: Bell,
    title: "Notifications",
    description: "Alert delivery preferences, channels, and severity thresholds",
  },
  {
    icon: Globe,
    title: "Region & Language",
    description: "Select your state, district, and preferred language",
  },
  {
    icon: Shield,
    title: "API & Data Sources",
    description: "Configure IMD, CWC, NCS, FIRMS, and custom data feeds",
  },
  {
    icon: Palette,
    title: "Appearance",
    description: "Theme, colour mode, map style, and density settings",
  },
  {
    icon: Database,
    title: "Data Retention",
    description: "Cache policy, local storage, and data export settings",
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Platform configuration, data sources, and notification preferences
        </p>
      </div>

      <div className="max-w-2xl space-y-3">
        {SETTINGS_SECTIONS.map(({ icon: Icon, title, description }, i) => (
          <div key={title}>
            <button
              id={`settings-${title.toLowerCase().replace(/\s+/g, "-")}`}
              className="group w-full"
            >
              <Card className="cursor-pointer transition-all group-hover:border-primary/40">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                  <Settings className="ml-auto h-4 w-4 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
                </CardContent>
              </Card>
            </button>
            {i < SETTINGS_SECTIONS.length - 1 && <Separator className="my-1 opacity-0" />}
          </div>
        ))}
      </div>
    </div>
  );
}
