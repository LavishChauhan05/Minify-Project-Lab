// import NextAuth from "next-auth";
// import GithubProvider from "next-auth/providers/github";
// import GoogleProvider from "next-auth/providers/google";
// import CredentialsProvider from "next-auth/providers/credentials";
// import clientPromise from "@/lib/mongodb";
// import bcrypt from "bcryptjs";


// const handler = NextAuth({
//   providers: [
//     GithubProvider({
//       clientId: process.env.GITHUB_ID,
//       clientSecret: process.env.GITHUB_SECRET,
//     }),

//     GoogleProvider({
//       clientId: process.env.GOOGLE_ID,
//       clientSecret: process.env.GOOGLE_SECRET,
//     }),

//     // ✅ Email/Password login
//     CredentialsProvider({
//       name: "Credentials",
//       credentials: {
//         email: {},
//         password: {},
//       },
//       async authorize(credentials) {
//         try {
//           const client = await clientPromise;
//           const db = client.db("Shortener");
//           const users = db.collection("users");

//           // find user in DB
//           const user = await users.findOne({
//             email: credentials.email,
//           });

//           if (!user) return null;

//           // compare password
//           const isValid = await bcrypt.compare(
//             credentials.password,
//             user.password
//           );

//           if (!isValid) return null;

//           return {
//             id: user._id.toString(),
//             email: user.email,
//             name: user.name,
//           };
//         } catch (err) {
//           console.error(err);
//           return null;
//         }
//       }
//     }),
//   ],

//   session: {
//     strategy: "jwt",
//   },

//   pages: {
//     signIn: "/login", // ✅ redirect to your login page
//   },

//   callbacks: {
//     async redirect({ url, baseUrl }) {
//       return baseUrl;
//     },
//   },

//   secret: process.env.NEXTAUTH_SECRET,
// });

// export { handler as GET, handler as POST };

import NextAuth from "next-auth";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import clientPromise from "@/lib/mongodb";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    }),

    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const client = await clientPromise;
        const db = client.db("Shortener");
        const users = db.collection("users");

        const user = await users.findOne({
          email: credentials.email,
        });

        if (!user) return null;

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValid) return null;

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    // ✅ SAVE GOOGLE/GITHUB USERS
    async signIn({ user, account }) {
      const client = await clientPromise;
      const db = client.db("Shortener");
      const users = db.collection("users");

      const existingUser = await users.findOne({
        email: user.email,
      });

      if (!existingUser) {
        await users.insertOne({
          name: user.name,
          email: user.email,
          image: user.image || null,
          provider: account.provider, // google | github
          password: null,
          createdAt: new Date(),
        });
      }

      return true;
    },

    // ✅ STORE USER ID IN TOKEN
    async jwt({ token, user }) {
      const client = await clientPromise;
      const db = client.db("Shortener");
      const users = db.collection("users");

      // 🔥 Always fetch user from DB
      if (token.email) {
        const dbUser = await users.findOne({ email: token.email });

        if (dbUser) {
          token.id = dbUser._id.toString(); // ✅ THIS IS THE KEY FIX
        }
      }

      return token;
    },

    // ✅ MAKE USER ID AVAILABLE IN FRONTEND
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };