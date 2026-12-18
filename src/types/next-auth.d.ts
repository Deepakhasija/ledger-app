import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      shopId: string;
      shopSlug: string;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    shopId: string;
    shopSlug: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    shopId: string;
    shopSlug: string;
  }
}
