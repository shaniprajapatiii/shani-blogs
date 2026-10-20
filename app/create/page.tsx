import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CreatePostForm from "./CreatePostForm";

export default async function CreatePostPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/create");
  }

  return <CreatePostForm />;
}
