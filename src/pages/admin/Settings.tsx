import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const Settings = () => {
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoApprove, setAutoApprove] = useState(false);

  return (
    <div className="p-6 md:p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl md:text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your organization settings</p>
      </div>

      <div className="space-y-6">
        <div className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Organization Profile</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Organization Name</label>
              <Input defaultValue="EventSphere Management" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Contact Email</label>
              <Input defaultValue="admin@eventsphere.com" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Phone</label>
              <Input defaultValue="+1 (555) 123-4567" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Website</label>
              <Input defaultValue="https://eventsphere.com" />
            </div>
          </div>
          <Button className="mt-4">Save Changes</Button>
        </div>

        <div className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Push Notifications</div>
                <div className="text-xs text-muted-foreground">Get notified about new registrations and updates</div>
              </div>
              <Switch checked={notifications} onCheckedChange={setNotifications} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Email Alerts</div>
                <div className="text-xs text-muted-foreground">Receive email summaries and important alerts</div>
              </div>
              <Switch checked={emailAlerts} onCheckedChange={setEmailAlerts} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Auto-approve Exhibitors</div>
                <div className="text-xs text-muted-foreground">Automatically approve exhibitor applications</div>
              </div>
              <Switch checked={autoApprove} onCheckedChange={setAutoApprove} />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border p-6">
          <h3 className="font-display font-semibold mb-4">Security</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Current Password</label>
              <Input type="password" placeholder="••••••••" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">New Password</label>
              <Input type="password" placeholder="••••••••" />
            </div>
            <Button variant="secondary">Update Password</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
