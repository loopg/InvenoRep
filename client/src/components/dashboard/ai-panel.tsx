import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage } from "@shared/schema";

export default function AIPanel() {
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const { data: chatMessages } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat-messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiRequest("POST", "/api/ai-prompt", { 
        message: userMessage 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/order-waves"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dock-schedules"] });
      setMessage("");
    },
  });

  const handleSendMessage = () => {
    if (message.trim()) {
      sendMessageMutation.mutate(message.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    "Show idle workers",
    "Optimize schedule", 
    "Create rule"
  ];

  const handleQuickAction = (action: string) => {
    setMessage(action);
  };

  return (
    <aside className="w-96 bg-card border-l border-border flex flex-col overflow-hidden" data-testid="ai-panel">
      {/* AI Panel Header */}
      <div className="px-6 py-4 border-b border-border bg-primary/5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Configure rules & interventions</p>
          </div>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4" data-testid="chat-history">
        {(!chatMessages || chatMessages.length === 0) ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-sm text-muted-foreground mb-2">Start a conversation with AI</p>
              <p className="text-xs text-muted-foreground">Ask me to create rules, optimize schedules, or manage tasks</p>
            </div>
          </div>
        ) : (
          chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 chat-message ${
                msg.sender === "user" ? "flex-row-reverse" : ""
              }`}
              data-testid={`message-${msg.sender}`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
                {msg.sender === "ai" ? (
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                ) : (
                  <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center">
                    <span className="text-xs font-semibold text-secondary-foreground">JD</span>
                  </div>
                )}
              </div>
              <div className={`flex-1 ${msg.sender === "user" ? "text-right" : ""}`}>
                <div
                  className={`${
                    msg.sender === "ai"
                      ? "bg-primary/10 rounded-lg rounded-tl-none"
                      : "bg-secondary/20 rounded-lg rounded-tr-none inline-block text-left"
                  } p-3`}
                >
                  <p className="text-sm text-foreground whitespace-pre-wrap">{msg.message}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {msg.timestamp && new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="space-y-3">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action) => (
              <Button
                key={action}
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => handleQuickAction(action)}
                data-testid={`quick-action-${action.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {action}
              </Button>
            ))}
          </div>

          {/* Text Input */}
          <div className="relative">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="pr-12 resize-none"
              rows={3}
              placeholder="Ask AI to create rules, optimize schedules, or manage tasks..."
              disabled={sendMessageMutation.isPending}
              data-testid="input-message"
            />
            <Button
              className="absolute right-2 bottom-2 p-2 h-8 w-8"
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              data-testid="button-send-message"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
