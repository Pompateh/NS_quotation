import { pgTable, serial, text, timestamp, integer, boolean, jsonb, varchar } from 'drizzle-orm/pg-core'

// Users table - authentication and roles
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('client'), // 'admin' or 'client'
  phone: text('phone'),
  company: text('company'),
  avatar: text('avatar'),
  isActive: boolean('is_active').default(true),
  mustChangePassword: boolean('must_change_password').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Projects table - main project/quotation tracking
export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').references(() => users.id).notNull(),
  questionnaireId: integer('questionnaire_id').references(() => questionnaires.id),
  name: text('name').notNull(),
  description: text('description'),
  quoteNumber: text('quote_number').unique(),
  items: jsonb('items'), // Selected services
  totalPrice: integer('total_price').default(0),
  paymentStatus: text('payment_status').default('unpaid').notNull(), // unpaid, pending, paid, partial, overdue
  paymentMethod: text('payment_method'), // bank, paypal, crypto
  paymentCurrency: varchar('payment_currency', { length: 8 }).default('VND').notNull(),
  paymentSchedule: jsonb('payment_schedule'),
  paymentAmount: integer('payment_amount').default(0),
  paymentDueDate: timestamp('payment_due_date'),
  paymentReference: text('payment_reference'),
  paymentTransactionId: text('payment_transaction_id'),
  paidAt: timestamp('paid_at'),
  contractUrl: text('contract_url'),
  contractStatus: text('contract_status').default('draft').notNull(), // draft, sent, signed
  contractSignedAt: timestamp('contract_signed_at'),
  status: text('status').default('inquiry').notNull(), // inquiry, quoted, in_progress, review, completed, cancelled
  progress: integer('progress').default(0), // 0-100 percentage
  startDate: timestamp('start_date'),
  dueDate: timestamp('due_date'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Tasks table - project tasks for tracking
export const tasks = pgTable('tasks', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  assignedTo: integer('assigned_to').references(() => users.id),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status').default('pending').notNull(), // pending, in_progress, review, completed
  priority: text('priority').default('medium'), // low, medium, high, urgent
  dueDate: timestamp('due_date'),
  completedAt: timestamp('completed_at'),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const projectSteps = pgTable('project_steps', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id).notNull(),
  title: text('title').notNull(),
  description: text('description'),
  sortOrder: integer('sort_order').default(0),
  isDone: boolean('is_done').default(false),
  doneAt: timestamp('done_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Comments table - for client/admin communication
export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').references(() => projects.id),
  taskId: integer('task_id').references(() => tasks.id),
  userId: integer('user_id').references(() => users.id).notNull(),
  content: text('content').notNull(),
  attachments: jsonb('attachments'), // Array of file URLs
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Questionnaires table - templates for client questionnaires
export const questionnaires = pgTable('questionnaires', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  questions: jsonb('questions').notNull(), // Array of question objects
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Questionnaire responses - client answers
export const questionnaireResponses = pgTable('questionnaire_responses', {
  id: serial('id').primaryKey(),
  questionnaireId: integer('questionnaire_id').references(() => questionnaires.id).notNull(),
  projectId: integer('project_id').references(() => projects.id),
  clientId: integer('client_id').references(() => users.id).notNull(),
  answers: jsonb('answers').notNull(), // Object with question_id: answer pairs
  status: text('status').default('draft'), // draft, submitted
  submittedAt: timestamp('submitted_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Client questionnaire assignment - choose a questionnaire template per client
export const clientQuestionnaires = pgTable('client_questionnaires', {
  id: serial('id').primaryKey(),
  clientId: integer('client_id').references(() => users.id).notNull(),
  questionnaireId: integer('questionnaire_id').references(() => questionnaires.id).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Leads table - inbound contact submissions from website (not a user account yet)
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: text('name'),
  email: text('email'),
  phone: text('phone'),
  company: text('company'),
  message: text('message'),
  items: jsonb('items'),
  totalPrice: integer('total_price').default(0),
  estimatedDays: text('estimated_days'),
  status: text('status').default('new').notNull(), // new, contacted, won, lost
  convertedUserId: integer('converted_user_id').references(() => users.id),
  closedAt: timestamp('closed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Services table - available services/packages
export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  nameVi: text('name_vi').notNull(),
  nameEn: text('name_en').notNull(),
  descriptionVi: text('description_vi'),
  descriptionEn: text('description_en'),
  price: integer('price').notNull(),
  estimatedDays: integer('estimated_days'),
  category: text('category'),
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
})

// Activity log - track all actions
export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  projectId: integer('project_id').references(() => projects.id),
  action: text('action').notNull(), // created, updated, deleted, commented, status_changed
  entityType: text('entity_type').notNull(), // project, task, comment, questionnaire
  entityId: integer('entity_id'),
  details: jsonb('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// Types for TypeScript
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type Task = typeof tasks.$inferSelect
export type NewTask = typeof tasks.$inferInsert
export type ProjectStep = typeof projectSteps.$inferSelect
export type NewProjectStep = typeof projectSteps.$inferInsert
export type Comment = typeof comments.$inferSelect
export type NewComment = typeof comments.$inferInsert
export type Questionnaire = typeof questionnaires.$inferSelect
export type NewQuestionnaire = typeof questionnaires.$inferInsert
export type QuestionnaireResponse = typeof questionnaireResponses.$inferSelect
export type NewQuestionnaireResponse = typeof questionnaireResponses.$inferInsert
export type ClientQuestionnaire = typeof clientQuestionnaires.$inferSelect
export type NewClientQuestionnaire = typeof clientQuestionnaires.$inferInsert
export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
export type Service = typeof services.$inferSelect
export type NewService = typeof services.$inferInsert
export type ActivityLog = typeof activityLogs.$inferSelect
export type NewActivityLog = typeof activityLogs.$inferInsert
