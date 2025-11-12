import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { TOKEN_COOKIE_NAME } from "@/lib/auth";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;

  if (token) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}
