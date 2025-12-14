import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'
import type { NeonQueryFunction } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!) as unknown as NeonQueryFunction<boolean, boolean>
export const db = drizzle(sql, { schema })
