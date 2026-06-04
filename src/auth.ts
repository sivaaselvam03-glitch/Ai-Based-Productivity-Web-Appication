import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verifyPhoneOtp } from "@/lib/phone-auth-store";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      id: "phone-otp",
      name: "Mobile OTP",
      credentials: {
        phone: { label: "Mobile number", type: "tel" },
        otp: { label: "OTP", type: "text" },
        name: { label: "Name", type: "text" }
      },
      async authorize(credentials) {
        const user = await verifyPhoneOtp({
          phone: String(credentials.phone ?? ""),
          code: String(credentials.otp ?? ""),
          name: String(credentials.name ?? "")
        });

        if (!user) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.phone,
          image: null
        };
      }
    })
  ],
  pages: {
    signIn: "/",
    error: "/"
  },
  session: {
    strategy: "jwt"
  }
});
