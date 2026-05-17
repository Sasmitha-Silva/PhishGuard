export interface ThreatFeedItem {
  id: string
  timestamp: string
  type: 'Credential' | 'BEC' | 'Invoice' | 'Banking' | 'MFA' | 'Malware'
  source: string
  target: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  description: string
  country: string
}

export const threatFeedItems: ThreatFeedItem[] = Array.from({ length: 25 }).map((_, i) => ({
  id: `threat-${i}`,
  timestamp: new Date(1715900000000 - i * 60000).toISOString().substr(11, 8),
  type: ['Credential', 'BEC', 'Invoice', 'Banking', 'MFA', 'Malware'][i % 6] as ThreatFeedItem['type'],
  source: `185.234.${i % 255}.${(i * 3) % 255}`,
  target: `user${i}@acme-corp.com`,
  severity: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'][i % 4] as ThreatFeedItem['severity'],
  description: `Detected suspicious ${['login attempt', 'attachment', 'wire transfer request', 'redirect chain'][i % 4]}`,
  country: ['US', 'RU', 'CN', 'BR', 'NG', 'IN'][i % 6],
}))

export interface SampleEmail {
  id: string
  label: string
  subject: string
  senderName: string
  senderEmail: string
  body: string
  score: number
  category: 'credential-phishing' | 'bec' | 'invoice-scam' | 'banking' | 'mfa-bypass' | 'tech-support'
  findings: Finding[]
  radarData: {
    urgency: number; deception: number; authority: number
    fear: number; credentialRisk: number; techSophistication: number
  }
  keywords: { word: string; count: number; threat: 'high' | 'medium' | 'low' }[]
  highlightPatterns: {
    pattern: string
    type: 'domain' | 'urgency' | 'financial' | 'link' | 'credential'
  }[]
}

export interface Finding {
  id: string
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  title: string
  explanation: string
  excerpt?: string
}

export const sampleEmails: SampleEmail[] = [
  {
    id: 'microsoft-verify',
    label: 'Microsoft Account Verification',
    subject: 'URGENT: Verify Your Microsoft Account Immediately',
    senderName: 'Microsoft Security Team',
    senderEmail: 'security@micros0ft-accounts.com',
    body: `Dear Valued Customer,

We have detected suspicious activity on your Microsoft account. Your account will be suspended within 24 hours unless you verify your identity immediately.

Click the link below to verify your account:
https://micros0ft-accounts.com/verify?token=abc123

If you do not verify within 24 hours, you will lose access to all Microsoft services including Outlook, OneDrive, and Teams.

This is an automated security alert. Do not reply to this email.

Microsoft Security Team
© 2024 Microsoft Corporation`,
    score: 94,
    category: 'credential-phishing',
    findings: [
      {
        id: 'f1', severity: 'CRITICAL',
        title: 'Spoofed sender domain',
        explanation: 'Sender domain "micros0ft-accounts.com" substitutes the letter "o" with the digit "0", a classic typosquatting technique designed to fool users at a glance.',
        excerpt: 'security@micros0ft-accounts.com'
      },
      {
        id: 'f2', severity: 'CRITICAL',
        title: 'Urgency language detected',
        explanation: 'Phrases like "suspended within 24 hours" and "immediately" are designed to trigger panic and bypass rational decision-making.',
        excerpt: 'suspended within 24 hours unless you verify your identity immediately'
      },
      {
        id: 'f3', severity: 'HIGH',
        title: 'Credential harvesting link',
        explanation: 'The URL leads to a domain not affiliated with Microsoft. The /verify path and token parameter suggest a credential capture form.',
        excerpt: 'https://micros0ft-accounts.com/verify?token=abc123'
      },
      {
        id: 'f4', severity: 'MEDIUM',
        title: 'Fear-based consequence',
        explanation: '"You will lose access to all Microsoft services" is designed to amplify fear and compel immediate action.',
      }
    ],
    radarData: { urgency: 95, deception: 90, authority: 85, fear: 88, credentialRisk: 96, techSophistication: 55 },
    keywords: [
      { word: 'urgent', count: 2, threat: 'high' },
      { word: 'suspended', count: 2, threat: 'high' },
      { word: 'verify', count: 3, threat: 'high' },
      { word: 'immediately', count: 2, threat: 'high' },
      { word: 'security alert', count: 1, threat: 'medium' },
      { word: 'automated', count: 1, threat: 'low' },
    ],
    highlightPatterns: [
      { pattern: 'micros0ft-accounts\\.com', type: 'domain' },
      { pattern: 'URGENT|immediately|24 hours|suspended', type: 'urgency' },
      { pattern: 'verify your', type: 'credential' },
      { pattern: 'https?:\\/\\/[^\\s]+', type: 'link' },
    ]
  },
  {
    id: 'paypal-banking',
    label: 'PayPal Account Limited',
    subject: 'Your PayPal Account has been temporarily restricted',
    senderName: 'PayPal Service',
    senderEmail: 'service@intl-pay-pal.com',
    body: `Hello Customer,
    
We noticed some unusual logins to your PayPal account and have temporarily limited your access. Please log in below and confirm your billing information to restore full access.

https://intl-pay-pal.com/login

Thank you,
PayPal Service`,
    score: 89,
    category: 'banking',
    findings: [],
    radarData: { urgency: 80, deception: 85, authority: 90, fear: 70, credentialRisk: 90, techSophistication: 60 },
    keywords: [],
    highlightPatterns: []
  },
  {
    id: 'ceo-wire',
    label: 'CEO Wire Transfer Request',
    subject: 'Confidential: Urgent Wire Transfer needed',
    senderName: 'John Smith (CEO)',
    senderEmail: 'ceo@acme-c0rp.com',
    body: `Are you available? I need an urgent wire transfer processed for a new acquisition. Please keep this confidential. Reply for details.`,
    score: 92,
    category: 'bec',
    findings: [],
    radarData: { urgency: 85, deception: 95, authority: 100, fear: 50, credentialRisk: 20, techSophistication: 30 },
    keywords: [],
    highlightPatterns: []
  },
  {
    id: 'crypto-wallet',
    label: 'MetaMask Wallet Recovery',
    subject: 'Action Required: Update your MetaMask Wallet',
    senderName: 'MetaMask Support',
    senderEmail: 'support@metarnask.io',
    body: `Due to a recent network upgrade, you must verify your recovery phrase to continue using your wallet. Failure to do so will result in a loss of funds.`,
    score: 98,
    category: 'credential-phishing',
    findings: [],
    radarData: { urgency: 90, deception: 92, authority: 80, fear: 95, credentialRisk: 100, techSophistication: 70 },
    keywords: [],
    highlightPatterns: []
  },
  {
    id: 'it-helpdesk',
    label: 'IT Helpdesk Password Expiry',
    subject: 'Password expires in 2 hours',
    senderName: 'IT Helpdesk',
    senderEmail: 'it-support@internal-corp.net',
    body: `Your corporate password will expire in 2 hours. Please log in to the portal to update it immediately:
https://internal-corp-portal.net/reset`,
    score: 85,
    category: 'credential-phishing',
    findings: [],
    radarData: { urgency: 95, deception: 80, authority: 85, fear: 60, credentialRisk: 95, techSophistication: 50 },
    keywords: [],
    highlightPatterns: []
  }
]

export interface RedirectNode {
  id: string
  url: string
  domain: string
  type: 'origin' | 'redirect' | 'tracker' | 'destination'
  malicious: boolean
  reputationScore: number
  country: string
  ip: string
  registeredDaysAgo: number
  ssl: 'valid' | 'self-signed' | 'expired' | 'none'
  hosting: string
  typosquats?: string
}

export interface RedirectChain {
  id: string
  label: string
  nodes: RedirectNode[]
  edges: { source: string; target: string }[]
}

export const redirectChains: RedirectChain[] = [
  {
    id: 'chain-1',
    label: 'bit.ly/3xR7q',
    nodes: [
      { id: '1', url: 'https://bit.ly/3xR7q', domain: 'bit.ly', type: 'origin', malicious: false, reputationScore: 80, country: 'US', ip: '1.2.3.4', registeredDaysAgo: 5000, ssl: 'valid', hosting: 'AWS' },
      { id: '2', url: 'https://track-metrics.com', domain: 'track-metrics.com', type: 'tracker', malicious: false, reputationScore: 40, country: 'US', ip: '5.6.7.8', registeredDaysAgo: 200, ssl: 'valid', hosting: 'Cloudflare' },
      { id: '3', url: 'https://micros0ft-login.com', domain: 'micros0ft-login.com', type: 'destination', malicious: true, reputationScore: 2, country: 'RU', ip: '185.234.219.42', registeredDaysAgo: 3, ssl: 'self-signed', hosting: 'Bulletproof Hosting', typosquats: 'microsoft.com' }
    ],
    edges: [{ source: '1', target: '2' }, { source: '2', target: '3' }]
  },
  {
    id: 'chain-2',
    label: 'paypa1-secure.com',
    nodes: [
      { id: '1', url: 'https://paypa1-secure.com', domain: 'paypa1-secure.com', type: 'origin', malicious: true, reputationScore: 5, country: 'CN', ip: '202.10.10.10', registeredDaysAgo: 5, ssl: 'none', hosting: 'Unknown' },
      { id: '2', url: 'https://paypa1-secure.com/login', domain: 'paypa1-secure.com', type: 'destination', malicious: true, reputationScore: 5, country: 'CN', ip: '202.10.10.10', registeredDaysAgo: 5, ssl: 'none', hosting: 'Unknown' }
    ],
    edges: [{ source: '1', target: '2' }]
  }
]

export interface Campaign {
  id: string
  name: string
  track: string
  startDate: string
  endDate: string
  volume: number
  peakVolume: number
  targetRegions: string[]
  phishingKit: string
  impersonatedBrand: string
  attackVector: 'email' | 'sms' | 'voice' | 'multi'
  estimatedVictims: number
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM'
  description: string
}

export const campaigns: Campaign[] = Array.from({ length: 18 }).map((_, i) => ({
  id: `camp-${i}`,
  name: `Campaign ${i + 1}`,
  track: ['Microsoft / Office 365', 'Banking & Financial', 'Crypto & Web3', 'Government', 'Healthcare', 'Package Delivery'][i % 6],
  startDate: new Date(1715900000000 - (365 - i * 20) * 86400000).toISOString(),
  endDate: new Date(1715900000000 - (365 - i * 20 - 15) * 86400000).toISOString(),
  volume: (i % 200000) + 10000,
  peakVolume: (i % 10000) + 1000,
  targetRegions: ['United States', 'United Kingdom', 'Canada', 'Australia'],
  phishingKit: ['EvilProxy', 'Evilginx2', 'GoPhish'][i % 3],
  impersonatedBrand: ['Microsoft', 'PayPal', 'Apple', 'Google', 'Amazon', 'Netflix'][i % 6],
  attackVector: ['email', 'sms', 'voice', 'multi'][i % 4] as Campaign['attackVector'],
  estimatedVictims: (i % 5000),
  severity: ['CRITICAL', 'HIGH', 'MEDIUM'][i % 3] as Campaign['severity'],
  description: `Large-scale campaign targeting ${['Microsoft', 'PayPal', 'Apple', 'Google', 'Amazon', 'Netflix'][i % 6]} users.`
}))

export interface CorrelationNode {
  id: string
  name: string
  type: 'actor' | 'kit' | 'infrastructure' | 'victim' | 'data'
  value: number
}

export interface CorrelationLink {
  source: string
  target: string
  value: number
}

export const correlationData: {
  nodes: CorrelationNode[]
  links: CorrelationLink[]
} = {
  nodes: [
    { id: 'actor1', name: 'APT-28', type: 'actor', value: 100 },
    { id: 'actor2', name: 'Scattered Spider', type: 'actor', value: 80 },
    { id: 'kit1', name: 'EvilProxy', type: 'kit', value: 120 },
    { id: 'kit2', name: 'GoPhish', type: 'kit', value: 60 },
    { id: 'infra1', name: 'Bulletproof Host', type: 'infrastructure', value: 90 },
    { id: 'infra2', name: 'Compromised Domains', type: 'infrastructure', value: 90 },
    { id: 'victim1', name: 'Financial', type: 'victim', value: 70 },
    { id: 'victim2', name: 'Healthcare', type: 'victim', value: 110 },
    { id: 'data1', name: 'Credentials', type: 'data', value: 130 },
    { id: 'data2', name: 'PII', type: 'data', value: 50 },
  ],
  links: [
    { source: 'actor1', target: 'kit1', value: 60 },
    { source: 'actor1', target: 'kit2', value: 40 },
    { source: 'actor2', target: 'kit1', value: 80 },
    { source: 'kit1', target: 'infra1', value: 80 },
    { source: 'kit1', target: 'infra2', value: 60 },
    { source: 'kit2', target: 'infra2', value: 40 },
    { source: 'infra1', target: 'victim1', value: 50 },
    { source: 'infra1', target: 'victim2', value: 30 },
    { source: 'infra2', target: 'victim1', value: 20 },
    { source: 'infra2', target: 'victim2', value: 80 },
    { source: 'victim1', target: 'data1', value: 50 },
    { source: 'victim1', target: 'data2', value: 20 },
    { source: 'victim2', target: 'data1', value: 80 },
    { source: 'victim2', target: 'data2', value: 30 },
  ]
}

export interface GraphNode {
  id: string
  label: string
  type: 'domain' | 'ip' | 'kit' | 'actor' | 'campaign'
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
}

export interface GraphLink { source: string; target: string; strength: number }

export const forceGraphData: { nodes: GraphNode[]; links: GraphLink[] } = {
  nodes: [
    { id: 'n1', label: '185.234.xx.xx', type: 'ip', severity: 'HIGH' },
    { id: 'n2', label: 'micros0ft.com', type: 'domain', severity: 'CRITICAL' },
    { id: 'n3', label: 'APT-28', type: 'actor', severity: 'CRITICAL' },
    { id: 'n4', label: 'EvilProxy', type: 'kit', severity: 'HIGH' },
    { id: 'n5', label: 'Q3 Campaign', type: 'campaign', severity: 'MEDIUM' },
  ],
  links: [
    { source: 'n3', target: 'n5', strength: 0.8 },
    { source: 'n5', target: 'n4', strength: 0.9 },
    { source: 'n4', target: 'n1', strength: 0.5 },
    { source: 'n1', target: 'n2', strength: 0.7 },
  ]
}

export interface InboxEmail {
  id: string
  from: string
  fromName: string
  subject: string
  preview: string
  body: string
  timestamp: string
  isPhishing: boolean
  difficulty: 'easy' | 'medium' | 'hard'
  missedSignals: string[]
  explanation: string
}

export const inboxEmails: InboxEmail[] = [
  {
    id: 'e1', from: 'it-helpdesk@yourcompany-reset.com', fromName: 'IT Dept', subject: 'Password Reset Required', preview: 'Your password expires in...', body: 'Your password expires in 2 hours...', timestamp: '09:14 AM', isPhishing: true, difficulty: 'medium', missedSignals: ['Sender domain is yourcompany-reset.com', 'Urgency'], explanation: 'This is a phishing attempt.'
  },
  {
    id: 'e2', from: 'service@paypal.com', fromName: 'PayPal', subject: 'Account Limited', preview: 'Action required on your account...', body: 'Log in here...', timestamp: '10:00 AM', isPhishing: true, difficulty: 'easy', missedSignals: ['Check the link destination'], explanation: 'Phishing.'
  },
  {
    id: 'e3', from: 'shipping@amazon.com', fromName: 'Amazon', subject: 'Your order has shipped', preview: 'Track your package...', body: 'Track here...', timestamp: '11:00 AM', isPhishing: false, difficulty: 'easy', missedSignals: [], explanation: 'Legitimate.'
  },
  {
    id: 'e4', from: 'hr@yourcompany.com', fromName: 'HR Team', subject: 'Important: W-2 Available', preview: 'Please review your tax info...', body: 'Review here...', timestamp: '12:00 PM', isPhishing: true, difficulty: 'hard', missedSignals: ['Unexpected timing'], explanation: 'Spear phishing.'
  },
  {
    id: 'e5', from: 'notifications@linkedin.com', fromName: 'LinkedIn', subject: 'You have 3 connection requests', preview: 'Accept requests...', body: 'Accept here...', timestamp: '01:00 PM', isPhishing: false, difficulty: 'easy', missedSignals: [], explanation: 'Legitimate.'
  },
  {
    id: 'e6', from: 'security@apple-id.com', fromName: 'Apple', subject: 'Your Apple ID was used', preview: 'Review activity...', body: 'Review here...', timestamp: '02:00 PM', isPhishing: true, difficulty: 'medium', missedSignals: ['Domain is apple-id.com'], explanation: 'Phishing.'
  },
  {
    id: 'e7', from: 'alerts@chase.com', fromName: 'Chase Bank', subject: 'Suspicious activity detected', preview: 'Verify your transactions...', body: 'Verify here...', timestamp: '03:00 PM', isPhishing: false, difficulty: 'medium', missedSignals: [], explanation: 'Legitimate.'
  },
  {
    id: 'e8', from: 'no-reply@accounts.google.com', fromName: 'Google', subject: 'Security alert for your account', preview: 'New sign in on Mac...', body: 'Review here...', timestamp: '04:00 PM', isPhishing: true, difficulty: 'hard', missedSignals: ['Look at full headers'], explanation: 'Phishing.'
  }
]

export interface AttackStage {
  id: string
  step: number
  label: string
  icon: string
  description: string
  attackerPerspective: string
  victimPerspective: string
  detectionOpportunities: string[]
  defenseRecommendation: string
  mitreId: string
  mitreName: string
  avgTimeSeconds: number
  successRate: number
}

export const attackStages: AttackStage[] = [
  { id: 's1', step: 1, label: 'Email Delivered', icon: 'Mail', description: 'Phishing email bypasses SEG', attackerPerspective: 'Target acquired', victimPerspective: 'Sees urgent email', detectionOpportunities: ['Domain age', 'DKIM fail'], defenseRecommendation: 'Tune SEG rules', mitreId: 'T1566', mitreName: 'Phishing', avgTimeSeconds: 1, successRate: 15 },
  { id: 's2', step: 2, label: 'Victim Clicks', icon: 'MousePointer2', description: 'User clicks link', attackerPerspective: 'Link clicked', victimPerspective: 'Clicks to "verify"', detectionOpportunities: ['Proxy logs'], defenseRecommendation: 'User training', mitreId: 'T1204', mitreName: 'User Execution', avgTimeSeconds: 30, successRate: 5 },
  { id: 's3', step: 3, label: 'Credential Theft', icon: 'Key', description: 'Victim enters credentials', attackerPerspective: 'Credentials captured', victimPerspective: 'Logs into fake portal', detectionOpportunities: ['Unusual POST'], defenseRecommendation: 'FIDO2 MFA', mitreId: 'T1056', mitreName: 'Input Capture', avgTimeSeconds: 8, successRate: 73 },
  { id: 's4', step: 4, label: 'MFA Bypass', icon: 'Smartphone', description: 'Session token captured via AiTM', attackerPerspective: 'Cookie extracted', victimPerspective: 'Approves MFA prompt', detectionOpportunities: ['Impossible travel'], defenseRecommendation: 'Conditional Access', mitreId: 'T1556', mitreName: 'Modify Authentication Process', avgTimeSeconds: 15, successRate: 40 },
  { id: 's5', step: 5, label: 'Account Takeover', icon: 'Unlock', description: 'Attacker accesses account', attackerPerspective: 'Logged in', victimPerspective: 'No noticeable impact yet', detectionOpportunities: ['New device login'], defenseRecommendation: 'Session risk policies', mitreId: 'T1078', mitreName: 'Valid Accounts', avgTimeSeconds: 60, successRate: 90 },
  { id: 's6', step: 6, label: 'Lateral Movement', icon: 'Network', description: 'Internal emails sent to other users', attackerPerspective: 'Spreading internally', victimPerspective: 'Unaware', detectionOpportunities: ['High volume internal mail'], defenseRecommendation: 'Internal mail scanning', mitreId: 'T1534', mitreName: 'Internal Spearphishing', avgTimeSeconds: 300, successRate: 20 },
  { id: 's7', step: 7, label: 'Data Exfiltration', icon: 'Database', description: 'Sensitive files downloaded', attackerPerspective: 'Data exfiltrated', victimPerspective: 'Data breach', detectionOpportunities: ['Large outbound transfers'], defenseRecommendation: 'DLP solutions', mitreId: 'T1048', mitreName: 'Exfiltration Over Alternative Protocol', avgTimeSeconds: 600, successRate: 95 },
]

export const dashboardStats = {
  totalThreats: 1284,
  highRiskEmails: 347,
  credentialAlerts: 89,
  brandsImpersonated: 23,
  trendData: Array.from({ length: 30 }).map((_, i) => ({
    date: new Date(1715900000000 - (29 - i) * 86400000).toISOString(),
    detected: (i % 200) + 50,
    blocked: (i % 180) + 40,
  })),
  donutData: [
    { label: 'Credential Phishing', value: 35, color: '#ff2d55' },
    { label: 'BEC',                 value: 20, color: '#b44dff' },
    { label: 'Invoice Scam',        value: 18, color: '#ffaa00' },
    { label: 'Banking',             value: 15, color: '#00d4ff' },
    { label: 'MFA Bypass',          value: 8,  color: '#ff6b35' },
    { label: 'Tech Support',        value: 4,  color: '#64748b' },
  ],
  brandData: [
    { brand: 'Microsoft', count: 342, color: '#00d4ff' },
    { brand: 'PayPal',    count: 287, color: '#003087' },
    { brand: 'Apple',     count: 203, color: '#b44dff' },
    { brand: 'Google',    count: 178, color: '#ffaa00' },
    { brand: 'Amazon',    count: 156, color: '#ff9900' },
    { brand: 'Netflix',   count: 134, color: '#ff2d55' },
    { brand: 'DHL',       count: 98,  color: '#ffcc00' },
    { brand: 'Chase',     count: 87,  color: '#117aca' },
  ],
  heatmapData: Array.from({ length: 84 }).map((_, i) => ({
    date: new Date(1715900000000 - (83 - i) * 86400000).toISOString(),
    count: (i % 100)
  }))
}
