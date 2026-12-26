# タスク管理アプリ

## 機能
- ログイン機能
- カテゴリ毎の管理機能
- タスク作成機能

## フロントエンド
- TypeScript
- React
- Next.js

## バックエンド
- Java
- Spring boot

## データベース
- MySQL

## 起動前の設定
1. `admin_backend` で `cp .env.example .env` を実行する
2. `openssl rand -hex 32` で生成した値を `.env` の `JWT_SECRET` に入れる
3. `admin_backend` をカレントディレクトリにして起動する（`.env` はそこから読み込まれる）

## よく使うSQL文
- mysql -u root -p //MySQLにログイン
- brew services start mysql //MySQLを起動
- show databases
- show tables


## よく使うアノテーション
- @GeneratedValue：自動で値を入れる
- @Table：エンティティとテーブルを直接結びつける
- @Transactional：処理を全て実行か全く実行しないか原子性を保つ
- @ManyToOne(fetch = FetchType.LAZY)：必要になるまで取得しない
- @RestController：@Controller＋@ResponseBodyと同じ。戻り値がJSONになる
- @RequestMapping：("/tasks")の共通部分を決める。毎回＠GetMappingなど書かなくていい
- @RequiredArgsConstructor：finalが付いたフィールドだけ自動でコンストラクタを作る
- @RequestBody：JSONを受け取る。引数に使う。
- @Valid：バリデーションの使用宣言。

## 備忘録
- DTO：フロントとバックエンドに渡したいデータを選別する。Entityを全て受け渡しするとセキュリティ上の問題がある。
- Request：バックエンドに送るデータ
- Response：フロントに送るデータ
- maches：平文, ハッシュ文の順番で書く

## 追加したい機能
- デッドロック
- 管理者権限
- タスクにタグ付け（勉強、家事、仕事）
- WBSを作成
- ダッシュボード（完了率や件数を表示）
- 期限切れ：もう直ぐ切れそう→黄色、切れた→赤
- 担当者を作成
- 物理削除
- 進捗別、担当者別
- タスク検索
- 各登録、編集画面のモーダル化
- マイページにユーザー情報を表示
- ヘッダー、フッダーの共通化と各ページの詳細化
- AWSを使ってデプロイ
