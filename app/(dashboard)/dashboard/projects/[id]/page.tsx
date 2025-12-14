'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface Question {
  id: string
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'radio'
  question: string
  options?: string[]
  required?: boolean
}

interface Questionnaire {
  id: number
  title: string
  description: string | null
  questions: Question[]
  isActive: boolean
}

interface QuestionnaireResponse {
  id: number
  answers: Record<string, any>
  status: 'draft' | 'submitted'
  submittedAt: string | null
  createdAt: string
}

interface ProjectStep {
  id: number
  projectId: number
  title: string
  description: string | null
  sortOrder: number
  isDone: boolean
  doneAt: string | null
}

interface PaymentSchedulePart {
  key: string
  title: string
  percent?: number
  amount?: number
  due?: string
  dueDate?: string | null
  isPaid?: boolean
  paidAt?: string | null
}

interface PaymentSchedule {
  currency?: string
  parts?: PaymentSchedulePart[]
}

interface Task {
  id: number
  title: string
  description: string
  status: string
  priority: string
  dueDate: string
}

interface Comment {
  id: number
  content: string
  createdAt: string
  userId: number
  userName: string
  userRole: string
}

interface Project {
  id: number
  questionnaireId?: number | null
  name: string
  description: string
  quoteNumber: string
  status: string
  progress: number
  totalPrice: number
  paymentStatus?: string
  paymentMethod?: string
  paymentCurrency?: string
  paymentAmount?: number
  paymentDueDate?: string
  paymentReference?: string
  paymentTransactionId?: string
  paidAt?: string
  contractUrl?: string
  contractStatus?: string
  contractSignedAt?: string
  items: any[]
  startDate: string
  dueDate: string
  createdAt: string
}

export default function ProjectDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const isAdmin = session?.user?.role === 'admin'
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [questionnaire, setQuestionnaire] = useState<Questionnaire | null>(null)
  const [questionnaireResponse, setQuestionnaireResponse] = useState<QuestionnaireResponse | null>(null)
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [savingAnswers, setSavingAnswers] = useState(false)

  const [steps, setSteps] = useState<ProjectStep[]>([])
  const [newStepTitle, setNewStepTitle] = useState('')
  const [savingStep, setSavingStep] = useState(false)

  useEffect(() => {
    fetchProjectData()
  }, [projectId])

  const fetchProjectData = async () => {
    try {
      const [projectRes, commentsRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/comments?projectId=${projectId}`),
      ])

      if (projectRes.ok) {
        const data = await projectRes.json()
        setProject(data.project)
        setTasks(data.tasks || [])

        await fetchSteps()

        const qid = data?.project?.questionnaireId
        if (qid) {
          await fetchQuestionnaire(Number(qid))
          await fetchQuestionnaireResponse(Number(qid))
        } else {
          setQuestionnaire(null)
          setQuestionnaireResponse(null)
          setAnswers({})
        }
      }

      if (commentsRes.ok) {
        const data = await commentsRes.json()
        setComments(data.comments || [])
      }
    } catch (error) {
      console.error('Failed to fetch project:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateProjectFields = async (fields: Record<string, any>) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })

      if (res.ok) {
        setProject(prev => prev ? { ...prev, ...fields } : null)
      }
    } catch (error) {
      console.error('Failed to update project:', error)
    }
  }

  const fetchSteps = async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}/steps`)
      if (!res.ok) return
      const data = await res.json()
      setSteps(data.steps || [])
    } catch (error) {
      console.error('Failed to fetch steps:', error)
    }
  }

  const addStep = async () => {
    if (!newStepTitle.trim()) return
    setSavingStep(true)
    try {
      const maxSort = steps.reduce((m, s) => Math.max(m, s.sortOrder || 0), 0)
      const res = await fetch(`/api/projects/${projectId}/steps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newStepTitle.trim(),
          sortOrder: maxSort + 1,
        }),
      })
      if (res.ok) {
        setNewStepTitle('')
        await fetchSteps()
      }
    } catch (error) {
      console.error('Failed to add step:', error)
    } finally {
      setSavingStep(false)
    }
  }

  const toggleStepDone = async (step: ProjectStep) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/steps/${step.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDone: !step.isDone }),
      })
      if (res.ok) {
        await fetchSteps()
      }
    } catch (error) {
      console.error('Failed to toggle step:', error)
    }
  }

  const deleteStep = async (step: ProjectStep) => {
    if (!confirm('Delete this step?')) return
    try {
      const res = await fetch(`/api/projects/${projectId}/steps/${step.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        await fetchSteps()
      }
    } catch (error) {
      console.error('Failed to delete step:', error)
    }
  }

  const fetchQuestionnaire = async (qid: number) => {
    try {
      const res = await fetch(`/api/questionnaires/${qid}`)
      if (!res.ok) return
      const data = await res.json()
      setQuestionnaire(data.questionnaire || null)
    } catch (error) {
      console.error('Failed to fetch questionnaire:', error)
    }
  }

  const fetchQuestionnaireResponse = async (qid: number) => {
    try {
      const res = await fetch(`/api/questionnaires/${qid}/responses?projectId=${projectId}`)
      if (!res.ok) return
      const data = await res.json()
      const first = (data.responses || [])[0] as QuestionnaireResponse | undefined
      if (first) {
        setQuestionnaireResponse(first)
        setAnswers(first.answers || {})
      } else {
        setQuestionnaireResponse(null)
        setAnswers({})
      }
    } catch (error) {
      console.error('Failed to fetch questionnaire response:', error)
    }
  }

  const setAnswer = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }))
  }

  const submitQuestionnaire = async (mode: 'draft' | 'submitted') => {
    if (!project?.questionnaireId) return
    if (!questionnaire) return

    for (const q of questionnaire.questions || []) {
      if (!q.required) continue
      const v = answers[q.id]
      const isEmptyArray = Array.isArray(v) && v.length === 0
      if (v === undefined || v === null || v === '' || isEmptyArray) {
        alert('Please complete all required questions before submitting.')
        return
      }
    }

    setSavingAnswers(true)
    try {
      const res = await fetch(`/api/questionnaires/${project.questionnaireId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          answers,
          status: mode,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        alert(data?.error || 'Failed to save questionnaire')
        return
      }

      await fetchQuestionnaireResponse(Number(project.questionnaireId))
      if (mode === 'submitted') {
        alert('Questionnaire submitted!')
      }
    } catch (error) {
      console.error('Failed to save questionnaire:', error)
      alert('Failed to save questionnaire')
    } finally {
      setSavingAnswers(false)
    }
  }

  const updateProjectField = async (field: string, value: any) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value }),
      })

      if (res.ok) {
        setProject(prev => prev ? { ...prev, [field]: value } : null)
      }
    } catch (error) {
      console.error('Failed to update project:', error)
    }
  }

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: parseInt(projectId),
          content: newComment,
        }),
      })

      if (res.ok) {
        setNewComment('')
        fetchProjectData() // Refresh comments
      }
    } catch (error) {
      console.error('Failed to submit comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const updateProjectStatus = async (newStatus: string) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        setProject(prev => prev ? { ...prev, status: newStatus } : null)
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const updateProgress = async (newProgress: number) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: newProgress }),
      })

      if (res.ok) {
        setProject(prev => prev ? { ...prev, progress: newProgress } : null)
      }
    } catch (error) {
      console.error('Failed to update progress:', error)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      inquiry: 'bg-gray-200 text-gray-700',
      quoted: 'bg-blue-100 text-blue-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      review: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-gray-200 text-gray-700'
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'text-gray-500',
      medium: 'text-blue-600',
      high: 'text-orange-600',
      urgent: 'text-red-600',
    }
    return colors[priority] || 'text-gray-500'
  }

  const formatMoney = (value: number, currency: string) => {
    const nf = new Intl.NumberFormat(currency === 'VND' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'VND',
      maximumFractionDigits: 0,
    })
    return nf.format(value || 0)
  }

  const paymentSchedule = (project as any)?.paymentSchedule as PaymentSchedule | null
  const paymentCurrency = (project as any)?.paymentCurrency || paymentSchedule?.currency || 'VND'
  const scheduleParts = (paymentSchedule?.parts || []) as PaymentSchedulePart[]

  const paidTotal = scheduleParts
    .filter((p) => !!p.isPaid)
    .reduce((sum, p) => sum + (typeof p.amount === 'number' ? p.amount : 0), 0)
  const totalPrice = typeof (project as any)?.totalPrice === 'number' ? (project as any).totalPrice : 0
  const derivedPaymentStatus = paidTotal <= 0 ? 'unpaid' : paidTotal >= totalPrice ? 'paid' : 'partial'

  const setPartPaid = async (key: string, isPaid: boolean) => {
    const nextParts = scheduleParts.map((p) =>
      p.key === key ? { ...p, isPaid, paidAt: isPaid ? (p.paidAt || new Date().toISOString().slice(0, 10)) : null } : p
    )
    const nextSchedule: PaymentSchedule = { ...paymentSchedule, currency: paymentCurrency, parts: nextParts }

    const nextPaidTotal = nextParts
      .filter((p) => !!p.isPaid)
      .reduce((sum, p) => sum + (typeof p.amount === 'number' ? p.amount : 0), 0)
    const nextStatus = nextPaidTotal <= 0 ? 'unpaid' : nextPaidTotal >= totalPrice ? 'paid' : 'partial'

    await updateProjectFields({
      paymentSchedule: nextSchedule,
      paymentAmount: nextPaidTotal,
      paymentStatus: nextStatus,
      paidAt: nextParts.find((p) => p.key === 'upfront')?.paidAt || null,
    })
  }

  const setPartPaidAt = async (key: string, paidAt: string | null) => {
    const nextParts = scheduleParts.map((p) => (p.key === key ? { ...p, paidAt } : p))
    const nextSchedule: PaymentSchedule = { ...paymentSchedule, currency: paymentCurrency, parts: nextParts }
    await updateProjectFields({
      paymentSchedule: nextSchedule,
      paidAt: key === 'upfront' ? paidAt : (project as any)?.paidAt || null,
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading project...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="font-mono text-sm text-gray-500">Project not found</p>
        <button onClick={() => router.back()} className="mt-4 btn-zine px-6 py-2 text-sm">
          Go Back
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <button 
            onClick={() => router.back()} 
            className="font-mono text-xs text-gray-500 hover:text-zine-orange mb-2"
          >
            ← Back to Projects
          </button>
          <h2 className="font-display text-3xl uppercase">{project.name}</h2>
          <p className="font-mono text-sm text-gray-500 mt-1">
            {project.quoteNumber || 'Quote pending'}
          </p>
        </div>
        <span className={`px-4 py-2 text-sm font-mono font-bold uppercase ${getStatusColor(project.status)}`}>
          {project.status.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Steps Checklist */}
          <div className="bg-white border-brutal">
            <div className="p-4 border-b-brutal flex justify-between items-start">
              <div>
                <h3 className="font-display text-lg uppercase">Steps</h3>
                <p className="font-mono text-xs text-gray-500">
                  {steps.filter((s) => s.isDone).length}/{steps.length} completed
                </p>
              </div>
              <span className={`px-3 py-1 text-xs font-mono font-bold uppercase ${getStatusColor(project.status)}`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>

            <div className="p-4 space-y-3">
              {steps.length === 0 ? (
                <p className="font-mono text-xs text-gray-500">No steps defined yet.</p>
              ) : (
                <div className="space-y-2">
                  {steps.map((s) => (
                    <div key={s.id} className="border-brutal p-3 flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 flex-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!s.isDone}
                          disabled={!isAdmin}
                          onChange={() => toggleStepDone(s)}
                          className="mt-1"
                        />
                        <div>
                          <p className={`font-bold ${s.isDone ? 'line-through text-gray-500' : ''}`}>{s.title}</p>
                          {s.description && (
                            <p className="text-sm text-gray-600">{s.description}</p>
                          )}
                          {s.doneAt && (
                            <p className="font-mono text-[10px] text-gray-500 mt-1">
                              Done: {new Date(s.doneAt).toLocaleString('vi-VN')}
                            </p>
                          )}
                        </div>
                      </label>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => deleteStep(s)}
                          className="px-3 py-2 text-xs font-mono border-brutal text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {isAdmin && (
                <div className="border-t pt-4">
                  <div className="flex gap-2">
                    <input
                      value={newStepTitle}
                      onChange={(e) => setNewStepTitle(e.target.value)}
                      className="flex-1 border-brutal p-3 font-mono text-sm"
                      placeholder="Add a step (e.g., Kickoff call)"
                    />
                    <button
                      type="button"
                      disabled={savingStep}
                      onClick={addStep}
                      className="btn-zine px-5 py-3 text-xs disabled:opacity-50"
                    >
                      {savingStep ? 'Adding...' : 'Add'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Questionnaire */}
          {project.questionnaireId ? (
            <div className="bg-white border-brutal">
              <div className="p-4 border-b-brutal">
                <h3 className="font-display text-lg uppercase">Questionnaire</h3>
                <p className="font-mono text-xs text-gray-500">
                  {questionnaireResponse?.status === 'submitted'
                    ? 'Submitted'
                    : 'Please fill this out to help us start faster.'}
                </p>
              </div>

              <div className="p-4 space-y-4">
                {!questionnaire ? (
                  <p className="font-mono text-xs text-gray-500">Loading questionnaire...</p>
                ) : (
                  <>
                    <div>
                      <p className="font-bold">{questionnaire.title}</p>
                      {questionnaire.description && (
                        <p className="text-sm text-gray-600 mt-1">{questionnaire.description}</p>
                      )}
                    </div>

                    {questionnaire.questions?.map((q) => {
                      const disabled = questionnaireResponse?.status === 'submitted'
                      const value = answers[q.id]

                      return (
                        <div key={q.id} className="border-t pt-4">
                          <label className="block font-mono text-xs font-bold uppercase mb-2">
                            {q.question}{q.required ? ' *' : ''}
                          </label>

                          {q.type === 'text' && (
                            <input
                              disabled={disabled}
                              value={value || ''}
                              onChange={(e) => setAnswer(q.id, e.target.value)}
                              className="w-full border-brutal p-3 font-mono text-sm disabled:opacity-60"
                            />
                          )}

                          {q.type === 'textarea' && (
                            <textarea
                              disabled={disabled}
                              value={value || ''}
                              onChange={(e) => setAnswer(q.id, e.target.value)}
                              className="w-full border-brutal p-3 font-mono text-sm h-28 disabled:opacity-60"
                            />
                          )}

                          {q.type === 'select' && (
                            <select
                              disabled={disabled}
                              value={value || ''}
                              onChange={(e) => setAnswer(q.id, e.target.value)}
                              className="w-full border-brutal p-3 font-mono text-sm disabled:opacity-60"
                            >
                              <option value="">Select...</option>
                              {(q.options || []).map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          )}

                          {q.type === 'radio' && (
                            <div className="space-y-2">
                              {(q.options || []).map((opt) => (
                                <label key={opt} className="flex items-center gap-2 font-mono text-xs">
                                  <input
                                    disabled={disabled}
                                    type="radio"
                                    name={q.id}
                                    checked={value === opt}
                                    onChange={() => setAnswer(q.id, opt)}
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          )}

                          {q.type === 'checkbox' && (
                            <div className="space-y-2">
                              {(q.options || []).map((opt) => {
                                const arr = Array.isArray(value) ? value : []
                                const checked = arr.includes(opt)
                                return (
                                  <label key={opt} className="flex items-center gap-2 font-mono text-xs">
                                    <input
                                      disabled={disabled}
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        const next = e.target.checked
                                          ? [...arr, opt]
                                          : arr.filter((x) => x !== opt)
                                        setAnswer(q.id, next)
                                      }}
                                    />
                                    <span>{opt}</span>
                                  </label>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {questionnaireResponse?.status === 'submitted' ? (
                      <div className="border-t pt-4">
                        <p className="font-mono text-xs text-gray-500">
                          Submitted at: {questionnaireResponse.submittedAt ? new Date(questionnaireResponse.submittedAt).toLocaleString('vi-VN') : '-'}
                        </p>
                      </div>
                    ) : (
                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          disabled={savingAnswers}
                          onClick={() => submitQuestionnaire('draft')}
                          className="btn-outline-zine px-6 py-2 text-xs disabled:opacity-50"
                        >
                          {savingAnswers ? 'Saving...' : 'Save Draft'}
                        </button>
                        <button
                          type="button"
                          disabled={savingAnswers}
                          onClick={() => submitQuestionnaire('submitted')}
                          className="btn-zine px-6 py-2 text-xs disabled:opacity-50"
                        >
                          {savingAnswers ? 'Submitting...' : 'Submit'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          ) : isAdmin ? (
            <div className="bg-white border-brutal p-6">
              <h3 className="font-display text-lg uppercase">Questionnaire</h3>
              <p className="font-mono text-xs text-gray-500 mt-1">
                No questionnaire yet. Create one inside this project.
              </p>
              <div className="mt-4">
                <Link
                  href={`/dashboard/questionnaires/new?projectId=${project.id}`}
                  className="btn-zine px-6 py-2 text-xs"
                >
                  Create Questionnaire
                </Link>
              </div>
            </div>
          ) : null}

          {/* Project Info */}
          <div className="bg-white border-brutal p-6">
            <h3 className="font-display text-lg uppercase mb-4">Project Details</h3>
            {project.description && (
              <p className="text-gray-600 mb-4">{project.description}</p>
            )}
            
            {/* Progress */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="font-mono text-xs uppercase">Progress</span>
                {isAdmin ? (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={project.progress}
                    onChange={(e) => updateProgress(parseInt(e.target.value))}
                    className="w-16 border-brutal p-1 text-center font-mono text-sm"
                  />
                ) : (
                  <span className="font-mono text-sm font-bold">{project.progress}%</span>
                )}
              </div>
              <div className="h-4 bg-gray-200 border-brutal">
                <div 
                  className="h-full bg-zine-orange transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {/* Status Update (Admin only) */}
            {isAdmin && (
              <div className="mb-4">
                <label className="block font-mono text-xs uppercase mb-2">Update Status</label>
                <select
                  value={project.status}
                  onChange={(e) => updateProjectStatus(e.target.value)}
                  className="w-full border-brutal p-2 font-mono text-sm"
                >
                  <option value="inquiry">Inquiry</option>
                  <option value="quoted">Quoted</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            )}

            {project.totalPrice > 0 && (
              <div className="pt-4 border-t">
                <span className="font-mono text-xs text-gray-500">Total Value</span>
                <p className="font-display text-2xl text-zine-orange">
                  {formatMoney(project.totalPrice, paymentCurrency)}
                </p>
              </div>
            )}
          </div>

          {/* Tasks */}
          <div className="bg-white border-brutal">
            <div className="p-4 border-b-brutal flex justify-between items-center">
              <h3 className="font-display text-lg uppercase">Tasks</h3>
              {isAdmin && (
                <Link 
                  href={`/dashboard/projects/${projectId}/tasks/new`}
                  className="font-mono text-xs text-zine-orange hover:underline"
                >
                  + Add Task
                </Link>
              )}
            </div>
            
            {tasks.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-mono text-sm text-gray-500">No tasks yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {tasks.map((task) => (
                  <div key={task.id} className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold">{task.title}</h4>
                        {task.description && (
                          <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-mono font-bold uppercase ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        <p className={`text-xs font-mono mt-1 ${getStatusColor(task.status)} px-2 py-0.5 inline-block`}>
                          {task.status}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="bg-white border-brutal">
            <div className="p-4 border-b-brutal">
              <h3 className="font-display text-lg uppercase">Comments</h3>
              <p className="font-mono text-xs text-gray-500">
                {isAdmin ? 'Communicate with your client' : 'Leave feedback or ask questions'}
              </p>
            </div>

            {/* Comment Form */}
            <form onSubmit={submitComment} className="p-4 border-b border-gray-200">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="w-full border-brutal p-3 font-mono text-sm h-24 resize-none"
              />
              <div className="mt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || !newComment.trim()}
                  className="btn-zine px-6 py-2 text-xs disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Comment'}
                </button>
              </div>
            </form>

            {/* Comments List */}
            {comments.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-mono text-sm text-gray-500">No comments yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{comment.userName}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 ${
                          comment.userRole === 'admin' 
                            ? 'bg-zine-orange text-white' 
                            : 'bg-gray-200 text-gray-700'
                        }`}>
                          {comment.userRole}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Info */}
          <div className="bg-white border-brutal p-6">
            <h3 className="font-display text-lg uppercase mb-4">Quick Info</h3>
            <div className="space-y-3">
              <div>
                <span className="font-mono text-xs text-gray-500 block">Created</span>
                <span className="text-sm">
                  {new Date(project.createdAt).toLocaleDateString('vi-VN')}
                </span>
              </div>
              {project.startDate && (
                <div>
                  <span className="font-mono text-xs text-gray-500 block">Start Date</span>
                  <span className="text-sm">
                    {new Date(project.startDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              )}
              {project.dueDate && (
                <div>
                  <span className="font-mono text-xs text-gray-500 block">Due Date</span>
                  <span className="text-sm font-bold">
                    {new Date(project.dueDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border-brutal p-6">
            <h3 className="font-display text-lg uppercase mb-4">Payment</h3>
            <div className="space-y-3">
              <div>
                <span className="font-mono text-xs text-gray-500 block">Method</span>
                {isAdmin ? (
                  <select
                    value={project.paymentMethod || ''}
                    onChange={(e) => updateProjectField('paymentMethod', e.target.value || null)}
                    className="w-full border-brutal p-2 font-mono text-sm"
                  >
                    <option value="">(not set)</option>
                    <option value="bank">Bank</option>
                    <option value="paypal">PayPal</option>
                    <option value="crypto">Crypto</option>
                  </select>
                ) : (
                  <span className="text-sm">{project.paymentMethod || '-'}</span>
                )}
              </div>

              <div className="border-t pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono text-xs text-gray-500 block">Currency</span>
                    <span className="text-sm">{paymentCurrency}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs text-gray-500 block">Status</span>
                    <span className="text-sm font-bold">{derivedPaymentStatus}</span>
                  </div>
                </div>

                <div className="mt-3 border-brutal bg-gray-50 p-3">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-gray-500">Paid</p>
                      <p className="font-bold">{formatMoney(paidTotal, paymentCurrency)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xs text-gray-500">Total</p>
                      <p className="font-bold">{formatMoney(totalPrice, paymentCurrency)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {scheduleParts.length === 0 ? (
                <p className="font-mono text-xs text-gray-500">No payment schedule set for this project.</p>
              ) : (
                <div className="space-y-2">
                  {scheduleParts.map((p) => (
                    <div key={p.key} className="border-brutal p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold">{p.title}</p>
                          <p className="font-mono text-xs text-gray-500">
                            {typeof p.amount === 'number' ? formatMoney(p.amount, paymentCurrency) : '-'}
                            {p.due ? ` • Due: ${p.due}` : ''}
                          </p>
                        </div>

                        <label className="flex items-center gap-2 font-mono text-xs uppercase">
                          <input
                            type="checkbox"
                            checked={!!p.isPaid}
                            disabled={!isAdmin}
                            onChange={(e) => setPartPaid(p.key, e.target.checked)}
                          />
                          Paid
                        </label>
                      </div>

                      {(isAdmin || p.paidAt) && (
                        <div className="mt-2">
                          <span className="font-mono text-[10px] text-gray-500 block uppercase">Paid date</span>
                          {isAdmin ? (
                            <input
                              type="date"
                              value={p.paidAt ? String(p.paidAt).slice(0, 10) : ''}
                              onChange={(e) => setPartPaidAt(p.key, e.target.value || null)}
                              className="w-full border-brutal p-2 font-mono text-sm"
                              disabled={!p.isPaid}
                            />
                          ) : (
                            <span className="text-sm">{p.paidAt ? new Date(p.paidAt).toLocaleDateString('vi-VN') : '-'}</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border-brutal p-6">
            <h3 className="font-display text-lg uppercase mb-4">Contract</h3>
            <div className="space-y-3">
              <div>
                <span className="font-mono text-xs text-gray-500 block">Status</span>
                {isAdmin ? (
                  <select
                    value={project.contractStatus || 'draft'}
                    onChange={(e) => updateProjectField('contractStatus', e.target.value)}
                    className="w-full border-brutal p-2 font-mono text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="sent">Sent</option>
                    <option value="signed">Signed</option>
                  </select>
                ) : (
                  <span className="text-sm font-bold">{project.contractStatus || 'draft'}</span>
                )}
              </div>

              <div>
                <span className="font-mono text-xs text-gray-500 block">Contract URL</span>
                {isAdmin ? (
                  <input
                    value={project.contractUrl || ''}
                    onChange={(e) => updateProjectField('contractUrl', e.target.value || null)}
                    className="w-full border-brutal p-2 font-mono text-sm"
                    placeholder="https://..."
                  />
                ) : project.contractUrl ? (
                  <a
                    href={project.contractUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-zine-orange hover:underline"
                  >
                    View Contract
                  </a>
                ) : (
                  <span className="text-sm">-</span>
                )}
              </div>

              <div>
                <span className="font-mono text-xs text-gray-500 block">Signed At</span>
                {isAdmin ? (
                  <input
                    type="date"
                    value={project.contractSignedAt ? new Date(project.contractSignedAt).toISOString().slice(0, 10) : ''}
                    onChange={(e) => updateProjectField('contractSignedAt', e.target.value || null)}
                    className="w-full border-brutal p-2 font-mono text-sm"
                  />
                ) : (
                  <span className="text-sm">
                    {project.contractSignedAt ? new Date(project.contractSignedAt).toLocaleDateString('vi-VN') : '-'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Admin Actions */}
          {isAdmin && (
            <div className="bg-white border-brutal p-6">
              <h3 className="font-display text-lg uppercase mb-4">Actions</h3>
              <div className="space-y-2">
                <Link 
                  href={`/dashboard/projects/${projectId}/edit`}
                  className="block w-full text-center btn-outline-zine py-2 text-xs"
                >
                  Edit Project
                </Link>
                <button 
                  onClick={() => {
                    if (confirm('Delete this project?')) {
                      fetch(`/api/projects/${projectId}`, { method: 'DELETE' })
                        .then(() => router.push('/dashboard/projects'))
                    }
                  }}
                  className="block w-full text-center border-brutal py-2 text-xs text-red-600 hover:bg-red-50"
                >
                  Delete Project
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
