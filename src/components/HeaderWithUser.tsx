import Header from "@/components/Header";
import { getAuthUser } from "@/lib/auth";

// サーバー側で認証済みユーザー情報を取得してHeaderに渡す
// （cookies()を使うため、呼び出し側で<Suspense>に包むこと）
export default async function HeaderWithUser() {
  const user = await getAuthUser();
  return <Header user={user} />;
}
