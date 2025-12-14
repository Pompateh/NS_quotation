'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

interface Question {
  id: string
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'radio'
  question: string
  options: string[]
  required: boolean
}

export default function NewQuestionnairePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])

  const projectId = searchParams.get('projectId')

  useEffect(() => {
    if (session?.user?.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [session, router])

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: `q-${Date.now()}`,
        type: 'text',
        question: '',
        options: [],
        required: false,
      },
    ])
  }

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const addOption = (questionIndex: number) => {
    const updated = [...questions]
    updated[questionIndex].options.push('')
    setQuestions(updated)
  }

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions]
    updated[questionIndex].options[optionIndex] = value
    setQuestions(updated)
  }

  const removeOption = (questionIndex: number, optionIndex: number) => {
    const updated = [...questions]
    updated[questionIndex].options = updated[questionIndex].options.filter((_, i) => i !== optionIndex)
    setQuestions(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title || questions.length === 0) {
      alert('Please add a title and at least one question')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/questionnaires', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, questions }),
      })

      if (res.ok) {
        const data = await res.json().catch(() => ({}))
        const createdId = data?.questionnaire?.id

        if (projectId && createdId) {
          const assignRes = await fetch(`/api/projects/${projectId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionnaireId: createdId }),
          })

          if (assignRes.ok) {
            router.push(`/dashboard/projects/${projectId}`)
            return
          }
        }

        router.push('/dashboard/questionnaires')
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to create questionnaire')
      }
    } catch (error) {
      alert('Failed to create questionnaire')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-2xl uppercase mb-6">Create Questionnaire</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white border-brutal p-6 space-y-4">
          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm"
              placeholder="Brand Discovery Questionnaire"
              required
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border-brutal p-3 font-mono text-sm h-24"
              placeholder="Help us understand your brand better..."
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-lg uppercase">Questions</h3>
            <button
              type="button"
              onClick={addQuestion}
              className="btn-outline-zine px-4 py-2 text-xs"
            >
              + Add Question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="bg-white border-brutal p-8 text-center">
              <p className="font-mono text-sm text-gray-500">No questions added yet</p>
              <button
                type="button"
                onClick={addQuestion}
                className="mt-4 btn-zine px-6 py-2 text-sm"
              >
                Add First Question
              </button>
            </div>
          ) : (
            questions.map((question, qIndex) => (
              <div key={question.id} className="bg-white border-brutal p-6">
                <div className="flex justify-between items-start mb-4">
                  <span className="font-mono text-xs text-gray-500">Question {qIndex + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className="text-red-500 text-xs font-mono hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="space-y-4">
                  <input
                    type="text"
                    value={question.question}
                    onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                    className="w-full border-brutal p-3 font-mono text-sm"
                    placeholder="Enter your question..."
                    required
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-xs mb-2">Type</label>
                      <select
                        value={question.type}
                        onChange={(e) => updateQuestion(qIndex, 'type', e.target.value)}
                        className="w-full border-brutal p-2 font-mono text-sm"
                      >
                        <option value="text">Short Text</option>
                        <option value="textarea">Long Text</option>
                        <option value="select">Dropdown</option>
                        <option value="radio">Single Choice</option>
                        <option value="checkbox">Multiple Choice</option>
                      </select>
                    </div>
                    <div className="flex items-center">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={question.required}
                          onChange={(e) => updateQuestion(qIndex, 'required', e.target.checked)}
                          className="mr-2"
                        />
                        <span className="font-mono text-xs">Required</span>
                      </label>
                    </div>
                  </div>

                  {['select', 'radio', 'checkbox'].includes(question.type) && (
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <label className="font-mono text-xs">Options</label>
                        <button
                          type="button"
                          onClick={() => addOption(qIndex)}
                          className="text-xs font-mono text-zine-orange hover:underline"
                        >
                          + Add Option
                        </button>
                      </div>
                      <div className="space-y-2">
                        {question.options.map((option, oIndex) => (
                          <div key={oIndex} className="flex gap-2">
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                              className="flex-1 border-brutal p-2 font-mono text-sm"
                              placeholder={`Option ${oIndex + 1}`}
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(qIndex, oIndex)}
                              className="px-3 text-red-500 hover:bg-red-50 border-brutal"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-zine px-8 py-3 text-sm disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Questionnaire'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn-outline-zine px-8 py-3 text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
