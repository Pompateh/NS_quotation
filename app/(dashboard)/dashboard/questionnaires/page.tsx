'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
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
  description: string
  questions: Question[]
  isActive: boolean
  createdAt: string
}

export default function QuestionnairesPage() {
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchQuestionnaires()
  }, [])

  const fetchQuestionnaires = async () => {
    try {
      const res = await fetch('/api/questionnaires')
      if (res.ok) {
        const data = await res.json()
        setQuestionnaires(data.questionnaires || [])
      }
    } catch (error) {
      console.error('Failed to fetch questionnaires:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteQuestionnaire = async (id: number) => {
    if (!confirm('Are you sure you want to delete this questionnaire?')) return
    
    try {
      const res = await fetch(`/api/questionnaires/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setQuestionnaires(questionnaires.filter(q => q.id !== id))
      }
    } catch (error) {
      console.error('Failed to delete questionnaire:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-mono text-sm animate-pulse">Loading questionnaires...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-display text-2xl uppercase">Questionnaires</h2>
          <p className="font-mono text-xs text-gray-500">
            {isAdmin ? 'Manage client questionnaires' : 'Complete questionnaires for your projects'}
          </p>
        </div>
        {isAdmin && (
          <Link href="/dashboard/questionnaires/new" className="btn-zine px-6 py-3 text-sm">
            + New Questionnaire
          </Link>
        )}
      </div>

      {questionnaires.length === 0 ? (
        <div className="bg-white border-brutal p-12 text-center">
          <p className="font-mono text-sm text-gray-500">No questionnaires available</p>
          {isAdmin && (
            <Link href="/dashboard/questionnaires/new" className="inline-block mt-4 btn-zine px-6 py-2 text-sm">
              Create First Questionnaire
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {questionnaires.map((questionnaire) => (
            <div key={questionnaire.id} className="bg-white border-brutal p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg">{questionnaire.title}</h3>
                {isAdmin && (
                  <span className={`px-2 py-1 text-[10px] font-mono ${questionnaire.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {questionnaire.isActive ? 'Active' : 'Inactive'}
                  </span>
                )}
              </div>
              
              {questionnaire.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{questionnaire.description}</p>
              )}
              
              <p className="font-mono text-xs text-gray-500 mb-4">
                {questionnaire.questions?.length || 0} questions
              </p>

              <div className="flex gap-2">
                {isAdmin ? (
                  <>
                    <Link 
                      href={`/dashboard/questionnaires/${questionnaire.id}`}
                      className="flex-1 text-center px-3 py-2 text-xs font-mono border-brutal hover:bg-gray-100"
                    >
                      View
                    </Link>
                    <Link 
                      href={`/dashboard/questionnaires/${questionnaire.id}/edit`}
                      className="flex-1 text-center px-3 py-2 text-xs font-mono border-brutal hover:bg-gray-100"
                    >
                      Edit
                    </Link>
                    <button 
                      onClick={() => deleteQuestionnaire(questionnaire.id)}
                      className="px-3 py-2 text-xs font-mono border-brutal text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </>
                ) : (
                  <Link 
                    href={`/dashboard/questionnaires/${questionnaire.id}/fill`}
                    className="flex-1 text-center btn-zine py-2 text-xs"
                  >
                    Fill Out
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
