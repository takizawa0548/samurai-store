import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db"; // DB共通モジュール
import { getAuthUser } from "@/lib/auth";
import { type FavoriteWithProduct } from "@/types/favorite";

// ログイン者のお気に入りデータをすべて取得（登録日時が新しい順）
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { message: "ログインしてください。" },
        { status: 401 },
      );
    }

    // お気に入りの全カラムに加え、一覧表示に必要な商品情報も取得
    const favorites = await executeQuery<FavoriteWithProduct>(
      `
      SELECT
        f.id,
        f.product_id,
        f.user_id,
        f.created_at,
        p.name,
        p.price,
        p.image_url,
        p.stock
      FROM favorites AS f
      INNER JOIN products AS p ON f.product_id = p.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC, f.id DESC;
      `,
      [user.userId],
    );

    return NextResponse.json(favorites);
  } catch (err) {
    console.error("お気に入り取得エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}

// お気に入りデータを登録（登録済みの場合はスキップして成功扱い）
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { message: "ログインしてください。" },
        { status: 401 },
      );
    }

    // リクエストから商品IDを取得
    const { productId } = await request.json();
    const id = Number(productId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { message: "商品IDが不正です。" },
        { status: 400 },
      );
    }

    // 商品の存在チェック（INSERT IGNOREは外部キー違反も無視してしまうため）
    const products = await executeQuery<{ id: number }>(
      "SELECT id FROM products WHERE id = ?;",
      [id],
    );
    if (products.length === 0) {
      return NextResponse.json(
        { message: "商品が見つかりませんでした。" },
        { status: 404 },
      );
    }

    // お気に入り情報をfavoritesテーブルに追加（登録済みならスキップ）
    await executeQuery(
      `
      INSERT IGNORE INTO favorites (product_id, user_id)
      VALUES (?, ?);
      `,
      [id, user.userId],
    );

    return NextResponse.json(
      { message: "お気に入りに追加しました。" },
      { status: 201 },
    );
  } catch (err) {
    console.error("お気に入り登録エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}
