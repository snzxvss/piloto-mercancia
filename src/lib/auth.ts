import { compare } from "bcryptjs"
import { readFile } from "node:fs/promises"
import path from "node:path"
import type { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

import type { User } from "@/lib/types"

async function getUsers(): Promise<User[]> {
  const usersPath = path.join(process.cwd(), "data", "users.json")
  const raw = await readFile(usersPath, "utf-8")
  return JSON.parse(raw) as User[]
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credenciales",
      credentials: {
        username: { label: "Usuario", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        const users = await getUsers()
        const user = users.find((item) => item.username === credentials.username)

        if (!user) {
          return null
        }

        const passwordOk = await compare(credentials.password, user.password)

        if (!passwordOk) {
          return null
        }

        return {
          id: user.id,
          name: user.nombre,
          username: user.username,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.username = (user as { username?: string }).username
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.username = token.username as string
      }
      return session
    },
  },
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      username: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    username?: string
  }
}
