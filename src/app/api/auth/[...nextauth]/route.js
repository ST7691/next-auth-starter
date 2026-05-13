import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { dbConnect } from "@/lib/dbConnect";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
// name image email
const userList = [
  { name: "bablu", password: "1234" },
  { name: "hablu", password: "4567" },
  { name: "gablu", password: "7890" },
];
export const authOptions = {
  // Configure one or more authentication providers
  providers: [
    CredentialsProvider({
      //  'Sign in with...name button
      name: "Email & Password",
      // form inputs
      credentials: {
        email: { label: "Email", type: "email", placeholder: "Enter Email" },
        password: {
          label: "Password",
          type: "password",
          placeholder: "Enter password",
        },
        // secretCode: {
        //   label: "secret code",
        //   type: "number",
        //   placeholder: "enter the scret code",
        // },
      },
      async authorize(credentials, req) {
        const { email, password } = credentials;
        const userCollection = await dbConnect("users");
        const user = await userCollection.findOne({ email });
        // const user = userList.find((u) => u.name == username);
        //   if user
        if (!user) {
          return null;
        }
        //   if password match
        // const isPasswordOk = user.password == password;
        const isPasswordOk = await bcrypt.compare(password, user.password);
        if (isPasswordOk) {
         return {
           id: user._id.toString(),
           name: user.name,
           email: user.email,
           role: user.role,
         };
        }
        // my own logic
        return null;
      },
    }),
    // google providdr
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    // git hub provider
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    // ...add more providers here
  ],
  // callbacks
  callbacks: {
    async signIn({ user, account, profile, email, credentials }) {
      // console.log("callback sign in ", {
      //   user,
      //   account,
      //   profile,
      //   email,
      //   credentials,
      // });
      try {
        if (!user.email) {
          return false;
        }
        const userCollection = await dbConnect("users");

        const isExist = await userCollection.findOne({
          email: user.email,
        });
        if (!isExist) {
          const payload = {
            ...user,
            provider: account.provider,
            providerId: account.providerAccountId,
            role: "user",
            createdAt: new Date().toISOString(),
          };

          await userCollection.insertOne(payload);
        }

        return true;
      } catch {
        return false;
      }
    },
    //base url
    // async redirect({ url, baseUrl }) {
    //   return baseUrl;
    // },

    // session
    async session({ session, token, user }) {
      if (session.user) {
        session.user.role = token.role;
      }
      return session;
    },
    // token
    async jwt({ token, user, account, profile, isNewUser }) {
      if (user) {
        token.email = user.email;
        token.role = user.role||'user';
      }
      return token;
    },
  },
};
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
