export interface AnalyticsCards {
  total_teams: number;
  total_members: number;
  total_forms: number;
  total_submissions: number;
  sms_credits_used: number;
}

export interface OutreachGrowthPoint {
  date: string;
  invited: number;
  attended: number;
}

export interface OutreachGrowth {
  points: OutreachGrowthPoint[];
}

export interface TopPerformer {
  user_id: string;
  name: string;
  invites_count: number;
  attended_count: number;
}

export interface RecentActivity {
  id: string;
  kind: string;
  actor_user_id: string;
  description?: string;
  at: string;
}

export interface OrgAnalytics {
  cards: AnalyticsCards;
  growth: OutreachGrowth;
  top_performers: TopPerformer[];
  recent_activity: RecentActivity[];
}

export interface LocationAnalytics {
  cards: AnalyticsCards;
  growth: OutreachGrowth;
  top_performers: TopPerformer[];
  recent_activity: RecentActivity[];
}

export interface WorkerAnalytics {
  cards: AnalyticsCards;
  growth: OutreachGrowth;
  recent_activity: RecentActivity[];
}
