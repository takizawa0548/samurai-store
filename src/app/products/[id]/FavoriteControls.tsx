"use client"; // クライアント（ブラウザ）側で動作

import { useState } from "react";

// お気に入り制御用コンポーネントに渡すデータ（props）の型定義
type FavoriteControlsProps = {
  productId: number;
  initialIsFavorite: boolean; // 初期表示時のお気に入り状態
};

// お気に入り制御用コンポーネント（商品詳細ページ専用）
export default function FavoriteControls({
  productId,
  initialIsFavorite,
}: FavoriteControlsProps) {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite); // お気に入り状態
  const [processing, setProcessing] = useState(false); // 処理中フラグ
  const [errorMessage, setErrorMessage] = useState(""); // エラーメッセージ

  // お気に入りリンク押下時のイベントハンドラ
  const handleFavorite = async () => {
    setErrorMessage("");
    setProcessing(true); // 処理が完了するまでリンクを無効化

    try {
      // お気に入り状態に応じて追加（POST）または解除（DELETE）
      const res = isFavorite
        ? await fetch(`/api/favorites/${productId}`, { method: "DELETE" })
        : await fetch("/api/favorites", {
            method: "POST",
            body: JSON.stringify({ productId }),
            headers: { "Content-Type": "application/json" },
          });

      if (res.ok) {
        // 成功時は反対のお気に入り状態に切り替え
        setIsFavorite((prev) => !prev);
      } else {
        const data = await res.json();
        setErrorMessage(data.message || "お気に入りの更新に失敗しました。");
      }
    } catch {
      setErrorMessage("通信エラーが発生しました。");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleFavorite}
        disabled={processing}
        className="text-teal-800 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ fontFamily: "sans-serif" }}
      >
        {isFavorite ? "♥ お気に入り解除" : "♡ お気に入り追加"}
      </button>
      {errorMessage && <p className="text-red-600 text-sm">{errorMessage}</p>}
    </div>
  );
}
