// 商品一覧ページの読み込み中表示（Next.jsが自動でSuspenseの fallback として使う）
export default function Loading() {
  return (
    <main className="p-8">
      <h1>商品一覧</h1>
      <p className="py-10 text-center text-gray-500">読み込み中...</p>
    </main>
  );
}
