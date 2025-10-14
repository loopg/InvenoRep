export default function DashboardHeader() {
  return (
    <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50" data-testid="dashboard-header">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center" data-testid="logo">
                <svg className="w-6 h-6 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground" data-testid="title">AI Operations Dashboard</h1>
                <p className="text-sm text-muted-foreground">Automated Labor & Scheduling Management</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* AI Status Indicator */}
            <div className="flex items-center space-x-2 px-4 py-2 bg-accent/10 rounded-lg border border-accent/20" data-testid="ai-status">
              <div className="w-2 h-2 bg-accent rounded-full pulse-dot"></div>
              <span className="text-sm font-medium text-accent-foreground">AI Agent Active</span>
            </div>
            
            {/* User Profile */}
            <div className="flex items-center space-x-3 px-4 py-2 bg-muted rounded-lg" data-testid="user-profile">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary-foreground">JD</span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium">John Doe</p>
                <p className="text-xs text-muted-foreground">Operations Manager</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
