"use client"; // クライアント（ブラウザ）側で動作

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { type FavoriteWithProduct } from "@/types/favorite";

// お気に入り一覧ページ
export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteWithProduct[]>([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const { addItem, isInCart } = useCart();

  // 初期表示時にお気に入りデータを取得
  useEffect(() => {
    const getFavorites = async () => {
      try {
        const res = await fetch("/api/favorites");
        const data = await res.json();
        if (!res.ok) {
          setErrorMessage(data.message || "お気に入りの取得に失敗しました。");
          return;
        }
        setFavorites(data); // お気に入りデータを更新
      } catch {
        setErrorMessage("通信エラーが発生しました。");
      } finally {
        setLoading(false); // 読み込み終了
      }
    };

    getFavorites();
  }, []);

  // お気に入り解除ボタン押下時のイベントハンドラ
  const handleRemove = async (productId: number) => {
    if (!window.confirm("本当にお気に入りから削除しますか？")) return;
    setErrorMessage("");

    try {
      const res = await fetch(`/api/favorites/${productId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        // 一覧から該当商品を除外
        setFavorites((prev) => prev.filter((f) => f.product_id !== productId));
      } else {
        const data = await res.json();
        setErrorMessage(data.message || "お気に入りの解除に失敗しました。");
      }
    } catch {
      setErrorMessage("通信エラーが発生しました。");
    }
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="my-4">
        <Link href="/account" className="text-indigo-600 hover:underline">
          ← マイページへ戻る
        </Link>
      </div>
      <h1 className="text-center mb-8">お気に入り一覧</h1>

      {errorMessage && (
        <p className="text-center text-red-600 mb-4">{errorMessage}</p>
      )}

      {loading ? (
        <p className="text-center py-12 text-gray-600 text-lg">
          お気に入りを読み込み中です...
        </p>
      ) : favorites.length === 0 ? (
        !errorMessage && (
          <p className="text-center py-12 text-gray-500">
            お気に入り商品はありません。
          </p>
        )
      ) : (
        <ul className="space-y-4 list-none pl-0">
          {favorites.map((item) => {
            const productId = item.product_id.toString();
            const inCart = isInCart(productId);
            const soldOut = (item.stock ?? 0) <= 0;
            const imageUrl = item.image_url
              ? `/uploads/${item.image_url}`
              : "/images/no-image.jpg";

            return (
              <li
                key={item.id}
                className="flex items-center gap-4 p-4 border border-gray-300 rounded-lg shadow-sm"
              >
                <Link href={`/products/${item.product_id}`} className="shrink-0">
                  <Image
                    src={imageUrl}
                    alt={item.name}
                    width={120}
                    height={120}
                    className="w-[120px] h-[120px] object-cover rounded-md"
                  />
                </Link>
                <div className="flex-grow">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-indigo-600 font-bold">
                    ¥{item.price.toLocaleString()}
                    <span className="text-sm font-normal text-gray-500">
                      （税込）
                    </span>
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() =>
                      addItem(
                        {
                          id: productId,
                          title: item.name,
                          price: item.price,
                          imageUrl: item.image_url ?? "",
                        },
                        1,
                      )
                    }
                    disabled={inCart || soldOut}
                    className={`py-2 px-4 rounded-sm min-w-[130px] ${
                      inCart || soldOut
                        ? "bg-gray-400 text-white cursor-not-allowed"
                        : "bg-indigo-500 hover:bg-indigo-600 text-white"
                    }`}
                  >
                    {inCart ? "追加済み" : soldOut ? "売り切れ" : "カートに追加"}
                  </button>
                  <button
                    onClick={() => handleRemove(item.product_id)}
                    className="border border-red-500 text-red-500 py-2 px-4 rounded-sm hover:bg-red-50"
                  >
                    お気に入り解除
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
