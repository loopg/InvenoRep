import { useState } from "react";
import type { AiRule } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface RulesSectionProps {
  rules: AiRule[];
  type: "labor" | "scheduling" | "waves";
}

export default function RulesSection({ rules, type }: RulesSectionProps) {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [ruleName, setRuleName] = useState("");
  const [ruleDescription, setRuleDescription] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const createRuleMutation = useMutation({
    mutationFn: async (ruleData: { name: string; description: string; type: string }) => {
      const response = await apiRequest("POST", "/api/ai-rules", {
        ...ruleData,
        condition: JSON.stringify({}),
        action: JSON.stringify({}),
        isActive: true,
        priority: 1,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-rules"] });
      setIsDialogOpen(false);
      setRuleName("");
      setRuleDescription("");
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split('\n').filter(line => line.trim());
    
    for (const line of lines) {
      if (line.trim()) {
        await createRuleMutation.mutateAsync({
          name: line.trim(),
          description: line.trim(),
          type,
        });
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;

    createRuleMutation.mutate({
      name: ruleName.trim(),
      description: ruleDescription.trim() || ruleName.trim(),
      type,
    });
  };

  const toggleRuleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await apiRequest("PUT", `/api/ai-rules/${id}`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-rules"] });
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/ai-rules/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-rules"] });
    },
  });

  const handleToggleRule = (rule: AiRule) => {
    toggleRuleMutation.mutate({ id: rule.id, isActive: !rule.isActive });
  };

  const handleDeleteRule = (id: string) => {
    if (confirm("Are you sure you want to delete this rule?")) {
      deleteRuleMutation.mutate(id);
    }
  };

  const title = type === "labor" ? "Active AI Rules" : type === "scheduling" ? "Active Scheduling Rules" : "Active Wave Rules";
  const testId = type === "labor" ? "labor-rules-section" : type === "scheduling" ? "scheduling-rules-section" : "waves-rules-section";

  return (
    <>
      {showSuccess && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg" data-testid="success-message">
          Rule successfully created
        </div>
      )}

      <div className="bg-card rounded-lg border border-border shadow-sm mb-6" data-testid={testId}>
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          </div>
          <Button onClick={() => setIsDialogOpen(true)} data-testid={`button-add-rule-${type}`}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Rule
          </Button>
        </div>

        <div className="p-6">
          {rules.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-lg font-medium text-muted-foreground">No rules configured</p>
              <p className="text-sm text-muted-foreground">Create rules to automate {type === "labor" ? "labor assignments" : type === "scheduling" ? "dock scheduling" : "order wave creation"}.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {rules.map((rule) => (
                <div 
                  key={rule.id} 
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border hover:border-primary/30 transition-colors"
                  data-testid={`rule-${rule.id}`}
                >
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${rule.isActive ? 'bg-accent' : 'bg-muted-foreground'}`} />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{rule.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{rule.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      rule.isActive ? 'bg-accent/10 text-accent' : 'bg-muted text-muted-foreground'
                    }`}>
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="p-2 h-8 w-8"
                      data-testid={`button-edit-rule-${rule.id}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="p-2 h-8 w-8"
                      onClick={() => handleToggleRule(rule)}
                      disabled={toggleRuleMutation.isPending}
                      data-testid={`button-toggle-rule-${rule.id}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                      </svg>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="p-2 h-8 w-8 text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteRule(rule.id)}
                      disabled={deleteRuleMutation.isPending}
                      data-testid={`button-delete-rule-${rule.id}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent data-testid="add-rule-dialog">
          <DialogHeader>
            <DialogTitle>Add New Rule</DialogTitle>
            <DialogDescription>
              Create a new automation rule for {type === "labor" ? "labor assignments" : type === "scheduling" ? "dock scheduling" : "order wave creation"}.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rule-name">Rule Name</Label>
              <Input
                id="rule-name"
                data-testid="input-rule-name"
                placeholder="Enter rule name"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rule-description">Rule Description (Optional)</Label>
              <Textarea
                id="rule-description"
                data-testid="input-rule-description"
                placeholder="Enter rule description"
                value={ruleDescription}
                onChange={(e) => setRuleDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="border-t pt-4">
              <Label htmlFor="rule-file">Or Upload Rules File</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Upload a text file with one rule per line
              </p>
              <Input
                id="rule-file"
                data-testid="input-rule-file"
                type="file"
                accept=".txt,.csv"
                onChange={handleFileUpload}
                disabled={createRuleMutation.isPending}
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-cancel-rule"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createRuleMutation.isPending}
                data-testid="button-submit-rule"
              >
                {createRuleMutation.isPending ? "Creating..." : "Create Rule"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
