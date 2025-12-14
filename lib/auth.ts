import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from './db'
import { users } from './db/schema'
import { eq } from 'drizzle-orm'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, _req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required')
        }

        const user = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email))
          .limit(1)

        if (!user[0]) {
          throw new Error('User not found')
        }

        if (!user[0].isActive) {
          throw new Error('Account is disabled')
        }

        const isValid = await bcrypt.compare(credentials.password, user[0].password)

        if (!isValid) {
          throw new Error('Invalid password')
        }

        return {
          id: String(user[0].id),
          email: user[0].email,
          name: user[0].name,
          role: user[0].role,
          mustChangePassword: !!user[0].mustChangePassword,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.mustChangePassword = !!(user as any).mustChangePassword
      }

      if (token.id) {
        const userRow = await db
          .select({
            role: users.role,
            mustChangePassword: users.mustChangePassword,
          })
          .from(users)
          .where(eq(users.id, Number(token.id)))
          .limit(1)

        if (userRow[0]) {
          token.role = userRow[0].role
          token.mustChangePassword = !!userRow[0].mustChangePassword
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.mustChangePassword = token.mustChangePassword as boolean
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
}
