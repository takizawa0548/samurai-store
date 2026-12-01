import { NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/db"; // DB共通モジュール
import { getAuthUser } from "@/lib/auth";

// 指定商品がログイン者のお気に入りに登録されているかを取得
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { message: "ログインしてください。" },
        { status: 401 },
      );
    }

    // URLのパラメータから商品IDを取得
    const { id } = await context.params;
    const productId = parseInt(id, 10);

    const result = await executeQuery<{ count: number }>(
      "SELECT COUNT(*) AS count FROM favorites WHERE product_id = ? AND user_id = ?;",
      [productId, user.userId],
    );

    // お気に入りが見つかった場合はtrue、見つからなかった場合はfalse
    return NextResponse.json({ isFavorite: result[0].count > 0 });
  } catch (err) {
    console.error("お気に入り取得エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}

// 指定商品をログイン者のお気に入りから削除
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json(
        { message: "ログインしてください。" },
        { status: 401 },
      );
    }

    // URLのパラメータから商品IDを取得
    const { id } = await context.params;
    const productId = parseInt(id, 10);

    // 他のユーザーのお気に入りを削除しないよう、ユーザーIDでも絞り込む
    await executeQuery(
      "DELETE FROM favorites WHERE product_id = ? AND user_id = ?;",
      [productId, user.userId],
    );

    return NextResponse.json({ message: "お気に入りを解除しました。" });
  } catch (err) {
    console.error("お気に入り削除エラー：", err);
    return NextResponse.json(
      { message: "サーバーエラーが発生しました。" },
      { status: 500 },
    );
  }
}
