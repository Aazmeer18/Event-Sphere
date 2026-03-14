import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getCurrentUser } from "@/lib/auth";

interface Expo {
  _id: string;
  title: string;
  createdBy?: { _id: string; name?: string; email?: string };
}

interface ExhibitorItem {
  exhibitor: { _id: string; name?: string; companyName?: string; email?: string };
}

interface Message {
  _id: string;
  from: { _id: string; name?: string; companyName?: string; email?: string };
  to: { _id: string; name?: string; companyName?: string; email?: string };
  subject: string;
  body: string;
  expo?: { _id: string; title?: string };
  readAt?: string | null;
  createdAt: string;
}

const AttendeeMessages = () => {
  const [searchParams] = useSearchParams();
  const prefillTo = searchParams.get("to");
  const prefillExpoId = searchParams.get("expoId");
  const [composeOpen, setComposeOpen] = useState(false);
  const [toUserId, setToUserId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [expoId, setExpoId] = useState(prefillExpoId ?? "");
  const [recipientType, setRecipientType] = useState<"organizer" | "exhibitor">(prefillTo ? "exhibitor" : "organizer");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["messages"],
    queryFn: () => apiRequest<Message[]>("/messages", { auth: true })
  });
  const { data: expos = [] } = useQuery<Expo[]>({
    queryKey: ["expos-public"],
    queryFn: () => apiRequest<Expo[]>("/expos")
  });
  const { data: expoDetail } = useQuery<Expo>({
    queryKey: ["expo", expoId],
    queryFn: () => apiRequest<Expo>(`/expos/${expoId}`),
    enabled: !!expoId
  });
  const { data: exhibitorsList = [] } = useQuery<ExhibitorItem[]>({
    queryKey: ["expo-exhibitors", expoId],
    queryFn: () => apiRequest<ExhibitorItem[]>(`/expos/${expoId}/exhibitors`),
    enabled: recipientType === "exhibitor" && !!expoId
  });

  const sendMessage = useMutation({
    mutationFn: (payload: { toUserId: string; subject: string; body: string; expoId?: string }) =>
      apiRequest("/messages", { method: "POST", auth: true, body: payload }),
    onSuccess: () => {
      toast({ title: "Message sent" });
      setComposeOpen(false);
      setSubject("");
      setBody("");
      setToUserId("");
      setExpoId("");
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    },
    onError: (e: Error) => toast({ title: "Send failed", description: e.message, variant: "destructive" })
  });

  const markRead = useMutation({
    mutationFn: (id: string) => apiRequest(`/messages/${id}/read`, { method: "PATCH", auth: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages"] })
  });

  const openCompose = () => {
    setComposeOpen(true);
    setRecipientType(prefillTo ? "exhibitor" : "organizer");
    setExpoId(prefillExpoId ?? "");
    setToUserId(prefillTo ?? "");
    setSubject("");
    setBody("");
  };

  useEffect(() => {
    if (recipientType === "organizer" && expoDetail?.createdBy) {
      setToUserId((expoDetail.createdBy as { _id: string })._id);
    }
  }, [recipientType, expoDetail]);

  useEffect(() => {
    if (prefillTo && composeOpen) setToUserId(prefillTo);
  }, [prefillTo, composeOpen]);

  useEffect(() => {
    if (prefillTo || prefillExpoId) setComposeOpen(true);
  }, [prefillTo, prefillExpoId]);

  const currentUserId = getCurrentUser()?.id;
  const received = messages.filter((m) => (m.to as { _id: string })?._id === currentUserId);
  const unreadCount = received.filter((m) => !m.readAt).length;

  const getOrganizerId = () => (expoDetail?.createdBy as { _id: string })?._id;
  const sendToId = recipientType === "organizer" ? getOrganizerId() : toUserId;

  return (
    <div className="p-6 md:p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">Contact event organizers or exhibitors</p>
        </div>
        <Button onClick={openCompose}>
          <Send size={16} className="mr-2" /> New message
        </Button>
      </div>

      {unreadCount > 0 && (
        <p className="text-sm text-primary font-medium mb-4">{unreadCount} unread</p>
      )}

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        {messages.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare size={48} className="mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">No messages yet.</p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              Message event organizers for support or exhibitors for inquiries.
            </p>
            <Button onClick={openCompose}>Send a message</Button>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {messages.map((m) => {
              const isIncoming = (m.to as { _id: string })?._id === currentUserId;
              const other = isIncoming ? (m.from as { name?: string; companyName?: string; email?: string }) : (m.to as { name?: string; companyName?: string; email?: string });
              const otherName = other?.companyName || other?.name || other?.email || "Unknown";
              const isUnread = isIncoming && !m.readAt;
              return (
                <li
                  key={m._id}
                  className={`p-4 hover:bg-secondary/30 transition-colors ${isUnread ? "bg-primary/5" : ""}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{otherName}</span>
                        {isIncoming && <span className="text-xs text-muted-foreground">(to you)</span>}
                        {!isIncoming && <span className="text-xs text-muted-foreground">(you sent)</span>}
                        {m.expo && (m.expo as { title?: string }).title && (
                          <span className="text-xs px-2 py-0.5 rounded bg-muted">{(m.expo as { title: string }).title}</span>
                        )}
                      </div>
                      {m.subject && <p className="text-sm text-muted-foreground mt-0.5">{m.subject}</p>}
                      <p className="text-sm mt-1 line-clamp-2">{m.body}</p>
                      <p className="text-xs text-muted-foreground mt-2">{new Date(m.createdAt).toLocaleString()}</p>
                    </div>
                    {isIncoming && !m.readAt && (
                      <Button variant="ghost" size="sm" onClick={() => markRead.mutate(m._id)}>Mark read</Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Send to</label>
              <div className="flex gap-2 mb-2">
                <Button type="button" variant={recipientType === "organizer" ? "default" : "outline"} size="sm" onClick={() => { setRecipientType("organizer"); setToUserId(""); setExpoId(""); }}>Organizer</Button>
                <Button type="button" variant={recipientType === "exhibitor" ? "default" : "outline"} size="sm" onClick={() => { setRecipientType("exhibitor"); setToUserId(prefillTo ?? ""); }}>Exhibitor</Button>
              </div>
              {recipientType === "organizer" && (
                <>
                  <label className="text-xs text-muted-foreground block mb-1">Select event (organizer will be contacted)</label>
                  <select value={expoId} onChange={(e) => { setExpoId(e.target.value); setToUserId(""); }} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">— Select event —</option>
                    {expos.map((e) => (
                      <option key={e._id} value={e._id}>{e.title}</option>
                    ))}
                  </select>
                  {expoDetail?.createdBy && (
                    <p className="text-xs text-muted-foreground mt-1">Organizer: {(expoDetail.createdBy as { name?: string }).name || (expoDetail.createdBy as { email?: string }).email}</p>
                  )}
                </>
              )}
              {recipientType === "exhibitor" && (
                <>
                  <label className="text-xs text-muted-foreground block mb-1">Select event</label>
                  <select value={expoId} onChange={(e) => setExpoId(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm mb-2">
                    <option value="">— Select event —</option>
                    {expos.map((e) => (
                      <option key={e._id} value={e._id}>{e.title}</option>
                    ))}
                  </select>
                  <label className="text-xs text-muted-foreground block mb-1">Select exhibitor</label>
                  <select value={toUserId} onChange={(e) => setToUserId(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">— Select —</option>
                    {exhibitorsList.map((item) => (
                      <option key={item.exhibitor._id} value={item.exhibitor._id}>
                        {item.exhibitor.companyName || item.exhibitor.name || item.exhibitor.email}
                      </option>
                    ))}
                    {expoId && exhibitorsList.length === 0 && <option value="">No exhibitors at this event</option>}
                  </select>
                </>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Subject (optional)</label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Message *</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Your message" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px]" required />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!body.trim()) {
                  toast({ title: "Enter message", variant: "destructive" });
                  return;
                }
                if (!sendToId) {
                  toast({ title: recipientType === "organizer" ? "Select an event" : "Select event and exhibitor", variant: "destructive" });
                  return;
                }
                sendMessage.mutate({ toUserId: sendToId, subject, body: body.trim(), expoId: expoId || undefined });
              }}
              disabled={sendMessage.isPending}
            >
              {sendMessage.isPending ? "Sending..." : "Send"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AttendeeMessages;
