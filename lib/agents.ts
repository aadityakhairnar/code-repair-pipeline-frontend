import type { AgentName } from './types'

export interface AgentConfig {
  name: AgentName
  role: string
  initials: string
  color: string
  accent: string
}

export const AGENTS: Record<AgentName, AgentConfig> = {
  Arjun: {
    name: 'Arjun',
    role: 'Engineering Manager',
    initials: 'AJ',
    color: '#F59E0B',
    accent: 'amber',
  },
  Priya: {
    name: 'Priya',
    role: 'Senior Developer',
    initials: 'PR',
    color: '#3B82F6',
    accent: 'blue',
  },
  Rohan: {
    name: 'Rohan',
    role: 'Junior Developer',
    initials: 'RO',
    color: '#8B5CF6',
    accent: 'purple',
  },
  Sneha: {
    name: 'Sneha',
    role: 'QA Engineer',
    initials: 'SN',
    color: '#10B981',
    accent: 'green',
  },
  Vikram: {
    name: 'Vikram',
    role: 'Code Reviewer',
    initials: 'VK',
    color: '#F97316',
    accent: 'orange',
  },
}
