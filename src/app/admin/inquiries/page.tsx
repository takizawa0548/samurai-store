import Link from "next/link";
import { cookies } from "next/headers";
import { type InquiryData } from "@/types/inquiry";

// 管理者用のお問い合わせ一覧ページ
export default async function AdminInquiriesPage() {
  // 管理者認証のため、リクエストのクッキーをAPIへ引き継ぐ
  const cookieStore = await cookies();

  // お問い合わせAPIからデータを取得
  const res = await fetch(`${process.env.BASE_URL}/api/inquiries`, {
    cache: "no-store",
    headers: { cookie: cookieStore.toString() },
  });
  const inquiries: InquiryData[] = await res.json();

  if (!res.ok || !Array.isArray(inquiries)) {
    console.error("お問い合わせデータの取得に失敗しました。");
    return (
      <p className="text-center text-gray-500 text-lg py-10">
        お問い合わせデータの取得に失敗しました。
      </p>
    );
  }

  // テーブルの共通スタイル
  const tableStyle = "px-5 py-3 border-b border-gray-300";

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-4">
        <Link href="/admin/products" className="text-indigo-600 hover:underline">
          ← トップページへ戻る
        </Link>
      </div>
      <h1 className="text-center">お問い合わせ一覧</h1>

      <div className="shadow-lg rounded-lg overflow-hidden mt-4">
        <table className="min-w-full leading-normal">
          <thead>
            <tr className="bg-gray-200 text-gray-700 text-left">
              <th className={tableStyle}>ID</th>
              <th className={tableStyle}>氏名</th>
              <th className={tableStyle}>メールアドレス</th>
              <th className={tableStyle}>お問い合わせ内容</th>
              <th className={tableStyle}>送信日時</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className={`${tableStyle} text-center text-gray-500`}
                >
                  お問い合わせはありません。
                </td>
              </tr>
            ) : (
              inquiries.map((inquiry) => (
                <tr key={inquiry.id} className="hover:bg-gray-100 align-top">
                  <td className={tableStyle}>{inquiry.id}</td>
                  <td className={tableStyle}>{inquiry.name}</td>
                  <td className={tableStyle}>{inquiry.email}</td>
                  <td className={`${tableStyle} whitespace-pre-wrap`}>
                    {inquiry.message}
                  </td>
                  <td className={`${tableStyle} whitespace-nowrap`}>
                    {new Date(inquiry.created_at).toLocaleString("ja-JP")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
