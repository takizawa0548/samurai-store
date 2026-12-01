// お気に入りデータの基本型定義（favoritesテーブルの全カラム）
export type FavoriteData = {
  id: number;
  product_id: number;
  user_id: number;
  created_at: string;
};

// お気に入り一覧で表示する商品情報付きのお気に入りデータ
export type FavoriteWithProduct = FavoriteData & {
  name: string;
  price: number;
  image_url: string | null;
  stock: number;
};
