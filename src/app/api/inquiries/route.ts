import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db"; // DB共通モジュール
import { getAuthUser } from "@/lib/auth";
import { type InquiryData } from "@/types/inquiry";

// すべてのお問い合わせデータを取得（送信日時が新しい順）
export async function GET() {
  try {
    // お問い合わせには個人情報が含まれるため、管理者のみ取得可能とする
    const user = await getAuthUser();
    if (!user?.isAdmin) {
      return NextResponse.json(
        { message: "管理者権限が必要です。" },
        { status: 403 },
      );
    }

    const inquiries = await executeQuery<InquiryData>(
      `
      SELECT id, name, email, message, created_at
      FROM inquiries
      ORDER BY created_at DESC, id DESC;
      `,
    );

    return NextResponse.json(inquiries);
  } catch (err) {
    console.error("お問い合わせ取得エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}

// お問い合わせデータを登録
export async function POST(request: NextRequest) {
  try {
    // リクエストに含まれる各データを取得
    const { name, email, message } = await request.json();

    // 未入力チェック
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { message: "すべての項目を入力してください。" },
        { status: 400 },
      );
    }

    // お問い合わせ情報をinquiriesテーブルに追加
    await executeQuery(
      `
      INSERT INTO inquiries (name, email, message)
      VALUES (?, ?, ?);
      `,
      [name.trim(), email.trim(), message.trim()],
    );

    return NextResponse.json(
      { message: "お問い合わせを送信しました。" },
      { status: 201 },
    );
  } catch (err) {
    console.error("お問い合わせ登録エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}
