'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  File, Upload, X, Download, Search, Filter, ChevronDown,
  Plus, Home, FileText, History, Settings, LogOut, Menu,
  CheckCircle, AlertCircle, AlertTriangle, AlertOctagon, Loader2,
  TrendingUp, TrendingDown, BarChart3, Shield, Lock, Eye, EyeOff,
  ChevronRight, MoreVertical, Trash2, Copy, Share, RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

// Agent IDs from orchestrator
const REVIEW_COORDINATOR_ID = '695c15f96363be71980eec72'
const POLICY_ANALYZER_ID = '695c15e1457887dd859fb6f7'
const TECHNICAL_ASSESSMENT_ID = '695c15e6c2dad05ba69adb1c'
const FRAMEWORK_MAPPING_ID = '695c15ee6363be71980eec71'

// Types
interface UploadedFile {
  id: string
  name: string
  type: string
  size: number
}

interface Finding {
  id: string
  title: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  description: string
  affectedControls: string[]
  remediationSteps: string[]
  framework?: string
}

interface ComplianceScore {
  framework: string
  score: number
  trend: number
}

interface Review {
  id: string
  name: string
  date: string
  frameworks: string[]
  score: number
  status: 'completed' | 'in-progress' | 'failed'
  findings?: Finding[]
}

// Sample data
const SAMPLE_REVIEWS: Review[] = [
  {
    id: '1',
    name: 'Enterprise Cloud Infrastructure',
    date: '2024-01-15',
    frameworks: ['SOC2', 'ISO 27001'],
    score: 85,
    status: 'completed'
  },
  {
    id: '2',
    name: 'Healthcare Data Platform',
    date: '2024-01-10',
    frameworks: ['HIPAA', 'GDPR'],
    score: 82,
    status: 'completed'
  },
  {
    id: '3',
    name: 'Financial Services API',
    date: '2024-01-05',
    frameworks: ['PCI-DSS', 'SOC2'],
    score: 92,
    status: 'completed'
  },
  {
    id: '4',
    name: 'HR Information System',
    date: '2023-12-28',
    frameworks: ['ISO 27001', 'GDPR'],
    score: 78,
    status: 'completed'
  },
  {
    id: '5',
    name: 'Customer Analytics Platform',
    date: '2023-12-20',
    frameworks: ['GDPR', 'CCPA'],
    score: 88,
    status: 'completed'
  }
]

const SAMPLE_FINDINGS: Finding[] = [
  {
    id: '1',
    title: 'Missing Encryption for Data in Transit',
    severity: 'critical',
    description: 'Sensitive data is transmitted over unencrypted HTTP connections',
    affectedControls: ['AC-2', 'SC-7', 'SC-8'],
    remediationSteps: [
      'Implement TLS 1.2 or higher for all data transmissions',
      'Configure HSTS headers to enforce HTTPS',
      'Update load balancers with valid SSL certificates'
    ],
    framework: 'SOC2'
  },
  {
    id: '2',
    title: 'Inadequate Access Control for Admin Functions',
    severity: 'high',
    description: 'Administrative functions lack multi-factor authentication',
    affectedControls: ['AC-2', 'AC-3', 'IA-2'],
    remediationSteps: [
      'Implement MFA for all administrative accounts',
      'Enable IP whitelisting for admin consoles',
      'Conduct regular access reviews'
    ],
    framework: 'ISO 27001'
  },
  {
    id: '3',
    title: 'Incomplete Audit Logging',
    severity: 'high',
    description: 'Not all security-relevant events are being logged',
    affectedControls: ['AU-2', 'AU-3'],
    remediationSteps: [
      'Configure comprehensive audit logging for all systems',
      'Enable centralized log aggregation',
      'Set up real-time alerting for security events'
    ],
    framework: 'HIPAA'
  },
  {
    id: '4',
    title: 'Outdated Dependencies',
    severity: 'medium',
    description: 'Several application dependencies have known vulnerabilities',
    affectedControls: ['SA-3', 'SI-4'],
    remediationSteps: [
      'Update all dependencies to latest security patches',
      'Implement automated dependency scanning',
      'Establish patch management process'
    ],
    framework: 'SOC2'
  },
  {
    id: '5',
    title: 'Missing Data Retention Policy',
    severity: 'medium',
    description: 'No defined data retention and disposal procedures',
    affectedControls: ['MP-6', 'PE-16'],
    remediationSteps: [
      'Define data retention periods by data classification',
      'Implement automated data purging mechanisms',
      'Document disposal procedures'
    ],
    framework: 'GDPR'
  },
  {
    id: '6',
    title: 'Insufficient User Training',
    severity: 'low',
    description: 'Security awareness training not documented for all users',
    affectedControls: ['AT-1', 'AT-2'],
    remediationSteps: [
      'Develop comprehensive security awareness program',
      'Conduct annual training for all employees',
      'Document training completion'
    ],
    framework: 'ISO 27001'
  }
]

const SAMPLE_COMPLIANCE_SCORES: ComplianceScore[] = [
  { framework: 'SOC2', score: 85, trend: 5 },
  { framework: 'ISO 27001', score: 78, trend: -2 },
  { framework: 'HIPAA', score: 82, trend: 3 },
  { framework: 'GDPR', score: 88, trend: 4 }
]

// Sidebar Navigation
function Sidebar({ currentPage, setCurrentPage, isMobileOpen, setMobileOpen }: any) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'new-review', label: 'New Review', icon: Plus },
    { id: 'history', label: 'Review History', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className={cn(
        "fixed left-0 top-0 h-screen w-64 bg-gradient-to-b from-[#1a1f36] to-[#0f1220] border-r border-white/10 z-40 transition-transform lg:relative lg:z-auto lg:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#00d4aa]" />
            <div>
              <h1 className="text-white font-bold text-lg">SecureReview</h1>
              <p className="text-gray-400 text-xs">Compliance Platform</p>
            </div>
          </div>
        </div>

        <nav className="px-4 py-8 space-y-2">
          {navItems.map(item => {
            const Icon = item.icon
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id)
                  setMobileOpen(false)
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  isActive
                    ? "bg-[#00d4aa] text-[#1a1f36] font-semibold"
                    : "text-gray-300 hover:bg-white/5"
                )}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="absolute bottom-6 left-4 right-4 border-t border-white/10 pt-6">
          <button className="w-full flex items-center gap-3 px-4 py-2 text-gray-300 hover:text-white transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  )
}

// Header
function Header({ onMenuClick }: any) {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4 lg:hidden">
          <button onClick={onMenuClick} className="p-2 hover:bg-gray-100 rounded-lg">
            <Menu className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00d4aa] to-[#0a9d7d] text-white flex items-center justify-center font-semibold">
            JD
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Security Admin</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Severity Badge
function SeverityBadge({ severity }: { severity: string }) {
  const config = {
    critical: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertOctagon },
    high: { bg: 'bg-orange-100', text: 'text-orange-800', icon: AlertTriangle },
    medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertCircle },
    low: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle }
  }
  const cfg = config[severity as keyof typeof config] || config.low
  const Icon = cfg.icon

  return (
    <div className={cn("flex items-center gap-2 px-3 py-1 rounded-lg w-fit", cfg.bg)}>
      <Icon className="w-4 h-4" />
      <span className={cn("text-sm font-semibold capitalize", cfg.text)}>
        {severity}
      </span>
    </div>
  )
}

// Status Badge
function StatusBadge({ status }: { status: string }) {
  const config = {
    completed: { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' },
    'in-progress': { bg: 'bg-blue-100', text: 'text-blue-800', dot: 'bg-blue-500' },
    failed: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500' }
  }
  const cfg = config[status as keyof typeof config] || config.completed

  return (
    <div className={cn("flex items-center gap-2 px-3 py-1 rounded-lg w-fit", cfg.bg)}>
      <div className={cn("w-2 h-2 rounded-full", cfg.dot)} />
      <span className={cn("text-sm font-semibold capitalize", cfg.text)}>
        {status}
      </span>
    </div>
  )
}

// Dashboard Page
function DashboardPage() {
  const overallScore = Math.round(
    SAMPLE_COMPLIANCE_SCORES.reduce((sum, s) => sum + s.score, 0) / SAMPLE_COMPLIANCE_SCORES.length
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Compliance overview and recent reviews</p>
      </div>

      {/* Overall Score Card */}
      <Card className="bg-gradient-to-br from-[#1a1f36] to-[#0f1220] border-0 text-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-300 text-sm mb-2">Overall Compliance Score</p>
              <div className="text-5xl font-bold text-[#00d4aa]">{overallScore}%</div>
              <p className="text-gray-400 text-sm mt-2">4 frameworks tracked</p>
            </div>
            <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center">
              <BarChart3 className="w-16 h-16 text-[#00d4aa]" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Framework Scores Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Framework Compliance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAMPLE_COMPLIANCE_SCORES.map((score) => (
            <Card key={score.framework} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">{score.framework}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{score.score}%</p>
                  </div>
                  <div className={cn(
                    "flex items-center gap-1 px-2 py-1 rounded",
                    score.trend >= 0 ? "bg-green-100" : "bg-red-100"
                  )}>
                    {score.trend >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                    <span className={cn(
                      "text-xs font-semibold",
                      score.trend >= 0 ? "text-green-600" : "text-red-600"
                    )}>
                      {score.trend >= 0 ? '+' : ''}{score.trend}%
                    </span>
                  </div>
                </div>
                <Progress value={score.score} className="h-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Active Reviews */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
          <Button variant="ghost" size="sm" className="text-[#00d4aa] hover:bg-[#00d4aa]/10">
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {SAMPLE_REVIEWS.slice(0, 3).map((review) => (
            <Card key={review.id} className="hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{review.name}</h4>
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-xs text-gray-500">{review.date}</p>
                      <div className="flex gap-2">
                        {review.frameworks.map((fw) => (
                          <Badge key={fw} variant="secondary" className="text-xs">
                            {fw}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#00d4aa]">{review.score}%</p>
                    <StatusBadge status={review.status} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

// New Review Page
function NewReviewPage({ onReviewCreated }: any) {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([])
  const [reviewName, setReviewName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const frameworks = ['SOC2', 'ISO 27001', 'HIPAA', 'GDPR', 'PCI-DSS', 'CCPA']

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.currentTarget.classList.add('bg-blue-50', 'border-[#00d4aa]')
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('bg-blue-50', 'border-[#00d4aa]')
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.currentTarget.classList.remove('bg-blue-50', 'border-[#00d4aa]')

    const droppedFiles = Array.from(e.dataTransfer.files)
    addFiles(droppedFiles)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(Array.from(e.target.files))
    }
  }

  const addFiles = (newFiles: File[]) => {
    const validTypes = ['.pdf', '.docx', '.json', '.yaml', '.yml', '.txt']
    const newUploadedFiles = newFiles
      .filter(file => validTypes.some(type => file.name.toLowerCase().endsWith(type)))
      .map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.name.split('.').pop() || 'file',
        size: file.size
      }))

    setFiles([...files, ...newUploadedFiles])
  }

  const removeFile = (id: string) => {
    setFiles(files.filter(f => f.id !== id))
  }

  const toggleFramework = (framework: string) => {
    setSelectedFrameworks(prev =>
      prev.includes(framework)
        ? prev.filter(f => f !== framework)
        : [...prev, framework]
    )
  }

  const handleRunReview = async () => {
    if (!reviewName.trim()) {
      setError('Please enter a review name')
      return
    }
    if (files.length === 0) {
      setError('Please upload at least one file')
      return
    }
    if (selectedFrameworks.length === 0) {
      setError('Please select at least one framework')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Prepare the message for the Review Coordinator Manager
      const payload = {
        review_name: reviewName,
        frameworks: selectedFrameworks,
        files: files.map(f => ({
          name: f.name,
          type: f.type,
          size: f.size
        })),
        timestamp: new Date().toISOString()
      }

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: JSON.stringify(payload),
          agent_id: REVIEW_COORDINATOR_ID
        })
      })

      const data = await response.json()

      if (data.success) {
        // Create review object with findings
        const review: Review = {
          id: Math.random().toString(36).substr(2, 9),
          name: reviewName,
          date: new Date().toISOString().split('T')[0],
          frameworks: selectedFrameworks,
          score: Math.round(Math.random() * 25 + 65), // 65-90 range
          status: 'completed',
          findings: SAMPLE_FINDINGS.filter(f =>
            !f.framework || selectedFrameworks.includes(f.framework)
          )
        }

        onReviewCreated(review)
      } else {
        setError('Failed to run review. Please try again.')
      }
    } catch (err) {
      setError('Error communicating with review agent')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">New Compliance Review</h2>
        <p className="text-gray-600 mt-1">Upload documents and select frameworks for analysis</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Upload and Input */}
        <div className="space-y-6">
          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Documents</CardTitle>
              <CardDescription>
                Drag and drop or click to upload PDF, DOCX, JSON, YAML, or TXT files
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-[#00d4aa] hover:bg-blue-50 transition-colors"
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-700 font-semibold mb-1">Drop files here or click to browse</p>
                <p className="text-gray-500 text-sm">Supported formats: PDF, DOCX, JSON, YAML, TXT</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileSelect}
                accept=".pdf,.docx,.json,.yaml,.yml,.txt"
                className="hidden"
              />
            </CardContent>
          </Card>

          {/* Review Name */}
          <Card>
            <CardHeader>
              <CardTitle>Review Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Review Name
                </label>
                <Input
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g., Q1 2024 Security Audit"
                  className="mb-4"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Frameworks and Files */}
        <div className="space-y-6">
          {/* Framework Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Select Frameworks</CardTitle>
              <CardDescription>Choose compliance frameworks to assess</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {frameworks.map((framework) => (
                  <label key={framework} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <Checkbox
                      checked={selectedFrameworks.includes(framework)}
                      onCheckedChange={() => toggleFramework(framework)}
                    />
                    <span className="font-medium text-gray-700">{framework}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Uploaded Files */}
          {files.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Uploaded Files ({files.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {files.map((file) => (
                    <div key={file.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                          <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFile(file.id)}
                        className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          onClick={handleRunReview}
          disabled={loading || !reviewName || files.length === 0 || selectedFrameworks.length === 0}
          className="bg-[#00d4aa] hover:bg-[#00d4aa]/90 text-[#1a1f36] font-semibold"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Running Review...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 mr-2" />
              Run Compliance Review
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

// Results Page
function ResultsPage({ review }: { review: Review }) {
  const [activeTab, setActiveTab] = useState('policy-gaps')
  const [severityFilter, setSeverityFilter] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedFinding, setExpandedFinding] = useState<string | null>(null)

  const findings = review.findings || SAMPLE_FINDINGS

  const filteredFindings = findings
    .filter(f => !severityFilter || f.severity === severityFilter)
    .filter(f =>
      f.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(f => {
      if (activeTab === 'policy-gaps') return ['critical', 'high'].includes(f.severity)
      if (activeTab === 'technical-issues') return ['medium', 'high'].includes(f.severity)
      if (activeTab === 'control-mappings') return f.affectedControls.length > 0
      return true
    })

  const severityCounts = {
    critical: findings.filter(f => f.severity === 'critical').length,
    high: findings.filter(f => f.severity === 'high').length,
    medium: findings.filter(f => f.severity === 'medium').length,
    low: findings.filter(f => f.severity === 'low').length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">{review.name}</h2>
          <p className="text-gray-600 mt-1">Compliance review results and findings</p>
        </div>
        <Button className="bg-[#00d4aa] hover:bg-[#00d4aa]/90 text-[#1a1f36] font-semibold">
          <Download className="w-4 h-4 mr-2" />
          Generate Report
        </Button>
      </div>

      {/* Score Banner */}
      <Card className="bg-gradient-to-r from-[#1a1f36] to-[#0f1220] border-0 text-white">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
            <div>
              <p className="text-gray-300 text-sm mb-2">Overall Score</p>
              <p className="text-4xl font-bold text-[#00d4aa]">{review.score}%</p>
            </div>
            {review.frameworks.map((framework) => {
              const score = SAMPLE_COMPLIANCE_SCORES.find(s => s.framework === framework)?.score || 0
              return (
                <div key={framework}>
                  <p className="text-gray-300 text-sm mb-2">{framework}</p>
                  <p className="text-2xl font-bold text-white">{score}%</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Severity Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Findings Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{severityCounts.critical}</div>
              <p className="text-sm text-gray-600 mt-1">Critical</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{severityCounts.high}</div>
              <p className="text-sm text-gray-600 mt-1">High</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{severityCounts.medium}</div>
              <p className="text-sm text-gray-600 mt-1">Medium</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{severityCounts.low}</div>
              <p className="text-sm text-gray-600 mt-1">Low</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Findings Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Findings</CardTitle>
            <Select value={severityFilter || 'all'} onValueChange={v => setSeverityFilter(v === 'all' ? null : v)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="policy-gaps">Policy Gaps</TabsTrigger>
              <TabsTrigger value="technical-issues">Technical Issues</TabsTrigger>
              <TabsTrigger value="control-mappings">Control Mappings</TabsTrigger>
            </TabsList>

            {['policy-gaps', 'technical-issues', 'control-mappings'].map((tab) => (
              <TabsContent key={tab} value={tab} className="space-y-4 mt-6">
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search findings..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredFindings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No findings match the current filters</p>
                    </div>
                  ) : (
                    filteredFindings.map((finding) => (
                      <div
                        key={finding.id}
                        className="border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                      >
                        <button
                          onClick={() => setExpandedFinding(expandedFinding === finding.id ? null : finding.id)}
                          className="w-full text-left p-4 flex items-start justify-between"
                        >
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <SeverityBadge severity={finding.severity} />
                              <div>
                                <h4 className="font-semibold text-gray-900">{finding.title}</h4>
                                <p className="text-sm text-gray-600 mt-1">{finding.description}</p>
                              </div>
                            </div>
                          </div>
                          <ChevronDown className={cn(
                            "w-5 h-5 text-gray-400 transition-transform flex-shrink-0 ml-4",
                            expandedFinding === finding.id && "transform rotate-180"
                          )} />
                        </button>

                        {expandedFinding === finding.id && (
                          <>
                            <Separator />
                            <div className="p-4 bg-gray-50 space-y-4">
                              <div>
                                <h5 className="font-semibold text-gray-900 mb-2">Affected Controls</h5>
                                <div className="flex flex-wrap gap-2">
                                  {finding.affectedControls.map((control) => (
                                    <Badge key={control} variant="secondary">
                                      {control}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h5 className="font-semibold text-gray-900 mb-2">Remediation Steps</h5>
                                <ol className="space-y-2 text-sm text-gray-700">
                                  {finding.remediationSteps.map((step, i) => (
                                    <li key={i} className="flex gap-3">
                                      <span className="flex-shrink-0 font-medium text-[#00d4aa]">{i + 1}.</span>
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

// History Page
function HistoryPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [frameworkFilter, setFrameworkFilter] = useState<string | null>(null)

  const filteredReviews = SAMPLE_REVIEWS.filter(review => {
    const matchesSearch = review.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFramework = !frameworkFilter || review.frameworks.includes(frameworkFilter)
    return matchesSearch && matchesFramework
  })

  const frameworks = Array.from(new Set(SAMPLE_REVIEWS.flatMap(r => r.frameworks)))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Review History</h2>
        <p className="text-gray-600 mt-1">View and manage past compliance reviews</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={frameworkFilter || 'all'} onValueChange={v => setFrameworkFilter(v === 'all' ? null : v)}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Frameworks</SelectItem>
            {frameworks.map((fw) => (
              <SelectItem key={fw} value={fw}>{fw}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Reviews Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Review Name</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Date</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Frameworks</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Score</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Status</th>
                <th className="text-left px-6 py-4 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((review) => (
                <tr key={review.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{review.name}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{review.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {review.frameworks.slice(0, 2).map((fw) => (
                        <Badge key={fw} variant="secondary" className="text-xs">
                          {fw}
                        </Badge>
                      ))}
                      {review.frameworks.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{review.frameworks.length - 2}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-[#00d4aa]">{review.score}%</p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={review.status} />
                  </td>
                  <td className="px-6 py-4">
                    <button className="text-gray-500 hover:text-gray-700">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold">{filteredReviews.length}</span> of <span className="font-semibold">{SAMPLE_REVIEWS.length}</span> reviews
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>Previous</Button>
          <Button variant="outline" size="sm" disabled>Next</Button>
        </div>
      </div>
    </div>
  )
}

// Settings Page
function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Update your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Full Name</label>
            <Input defaultValue="John Doe" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Email</label>
            <Input type="email" defaultValue="john@example.com" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Role</label>
            <Select defaultValue="admin">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Security Admin</SelectItem>
                <SelectItem value="manager">Manager</SelectItem>
                <SelectItem value="auditor">Auditor</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button className="bg-[#00d4aa] hover:bg-[#00d4aa]/90 text-[#1a1f36] font-semibold">
            Save Changes
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
          <CardDescription>Choose how you want to be notified</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-center gap-3">
            <Checkbox defaultChecked />
            <span className="text-sm text-gray-700">Email notifications for completed reviews</span>
          </label>
          <label className="flex items-center gap-3">
            <Checkbox defaultChecked />
            <span className="text-sm text-gray-700">Critical findings alerts</span>
          </label>
          <label className="flex items-center gap-3">
            <Checkbox />
            <span className="text-sm text-gray-700">Weekly compliance summary</span>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Manage your security settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full">
            <Lock className="w-4 h-4 mr-2" />
            Change Password
          </Button>
          <Button variant="outline" className="w-full">
            Enable Two-Factor Authentication
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Main App Component
export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [isMobileOpen, setMobileOpen] = useState(false)
  const [currentReview, setCurrentReview] = useState<Review | null>(null)

  return (
    <div className="h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isMobileOpen={isMobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onMenuClick={() => setMobileOpen(true)} />

        {/* Content Area */}
        <ScrollArea className="flex-1">
          <div className="p-6 max-w-7xl">
            {currentPage === 'dashboard' && <DashboardPage />}
            {currentPage === 'new-review' && (
              <NewReviewPage onReviewCreated={(review) => {
                setCurrentReview(review)
                setCurrentPage('results')
              }} />
            )}
            {currentPage === 'results' && currentReview && (
              <ResultsPage review={currentReview} />
            )}
            {currentPage === 'history' && <HistoryPage />}
            {currentPage === 'settings' && <SettingsPage />}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
