// 全ページ共通の読み込み中表示（Next.jsが自動でSuspenseのfallbackとして使う）
// Cache Componentsでは、クッキー・クエリパラメータ・キャッシュしないfetchなど
// リクエスト時にしか分からないデータを扱う部分をSuspenseで囲む必要があるため、
// ルートに置いて全ページをSuspense境界の内側にする
export default function Loading() {
  return (
    <main className="container mx-auto px-4 py-8">
      <p className="py-10 text-center text-gray-500">読み込み中...</p>
    </main>
  );
}
