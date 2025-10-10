import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getUserByEmail, verifyPassword, createUser } from '@/lib/db/users';

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        debugger
        console.dir(1)
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await getUserByEmail(credentials.email);

        console.dir(user)
        if (!user) {
          return null;
        }



        const isValid = await verifyPassword(credentials.password, user.password);

        if (!isValid) {
          return null;
        }

        console.dir(2222222222)

        return {
          id: user._id?.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          _id: user._id?.toString()
        };
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Handle Google Sign In
      if (account?.provider === 'google') {
        const existingUser = await getUserByEmail(user.email!);

        console.dir(900000000000000);
        console.dir(existingUser)

        if (!existingUser) {
          // Create new user from Google profile
          await createUser({
            name: user.name || '',
            email: user.email!,
            password: '', // No password for OAuth users
            role: 'user'
          });
        }
        else {
          // Attach existing user’s ID to the user object
          user.id = existingUser._id?.toString();
          user.role = existingUser.role || 'user';
          user._id = existingUser._id?.toString();

          console.dir(user);
        }
      }
      return true;
    },
    async jwt({ token, user }) {

      console.dir(3333333333)
      console.dir(token)
      console.dir(user)
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token._id = user.id;
      }
      return token;
    },
    async session({ session, token }) {

      console.dir(4444444444444)
      console.dir(session)
      console.dir(token)
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
        session.user._id = token._id as string;

      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt'
  },
  secret: process.env.NEXTAUTH_SECRET
});

export { handler as GET, handler as POST };
