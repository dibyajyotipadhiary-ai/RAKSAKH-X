import { User, Mail, Phone, MapPin, Badge as BadgeIcon, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account details, role, and jurisdiction settings
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile card */}
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/20 text-3xl font-bold text-primary">
              A
            </div>
            <div>
              <p className="text-lg font-semibold">Administrator</p>
              <p className="text-sm text-muted-foreground">NDMA, New Delhi</p>
            </div>
            <Badge variant="default">Admin</Badge>
            <Separator />
            <Button variant="outline" size="sm" id="edit-profile-btn" className="w-full">
              Edit Profile
            </Button>
          </CardContent>
        </Card>

        {/* Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { icon: User, label: "Full Name", value: "—" },
              { icon: Mail, label: "Email Address", value: "—" },
              { icon: Phone, label: "Phone", value: "—" },
              { icon: MapPin, label: "Jurisdiction", value: "National (NDMA)" },
              { icon: BadgeIcon, label: "Role", value: "Administrator" },
              { icon: Calendar, label: "Member Since", value: "—" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-sm font-medium">{value}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
