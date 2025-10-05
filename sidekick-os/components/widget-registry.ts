export interface WidgetDescriptor {
  id: string;
  title: string;
  subtitle?: string;
}

export const defaultWidgets: WidgetDescriptor[] = [
  { id: 'my-work-today', title: 'My Work Today', subtitle: 'Active, completed, errors' },
  { id: 'runs-by-status', title: 'Runs by Status', subtitle: 'Distribution for the last 24h' },
  { id: 'recent-briefs', title: 'Recent Research Briefs' },
  { id: 'email-drafts', title: 'Latest Email Drafts' },
  { id: 'upcoming-calendar', title: 'Upcoming Calendar' },
];
