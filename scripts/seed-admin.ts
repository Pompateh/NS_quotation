import 'dotenv/config'
import { db } from '../lib/db'
import { users } from '../lib/db/schema'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'

async function seedAdmin() {
  const adminEmail = 'admin@newstalgia.studio'
  const adminPassword = 'admin123' // Change this in production!

  try {
    // Check if admin exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1)

    if (existing[0]) {
      console.log('Admin user already exists')
      return
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash(adminPassword, 12)
    
    await db.insert(users).values({
      email: adminEmail,
      password: hashedPassword,
      name: 'Admin',
      role: 'admin',
      company: 'NEWStalgia Studio',
    })

    console.log('Admin user created successfully!')
    console.log('Email:', adminEmail)
    console.log('Password:', adminPassword)
    console.log('\n⚠️  Please change the password after first login!')
  } catch (error) {
    console.error('Failed to seed admin:', error)
  }
}

seedAdmin()
