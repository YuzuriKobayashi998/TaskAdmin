# TaskAdmin

カテゴリごとにタスクを管理するWebアプリです。Next.jsの画面とSpring BootのAPIを、AWS上に構築した環境へデプロイしました。

- **公開URL:** https://d3lor5u9eebkhe.cloudfront.net/user/login
- **公開期間:** 2026年12月30日から約2週間(学習目的のため、終了後はAWS上のリソースを削除します)

## 主な機能

- ユーザー登録、ログイン、ユーザー情報の変更と削除
- カテゴリの作成、編集、完了、削除
- カテゴリごとのタスクの作成、編集、完了、削除(優先度と期限つき)
- カテゴリとタスクの検索
- 期限切れと3日以内のタスクを、マイページの上にまとめて表示

| マイページ | タスク一覧 |
| --- | --- |
| ![カテゴリが期限の近い順に並ぶマイページ](docs/images/app-mypage.png) | ![カテゴリの中のタスクが並ぶタスク一覧](docs/images/app-tasks.png) |

## 使用技術

| 分野 | 技術 |
| --- | --- |
| フロントエンド | TypeScript、React 19、Next.js 16、Tailwind CSS 4 |
| バックエンド | Java 17、Spring Boot 3.5、Spring Security、JWT |
| データベース | MySQL 8.4(Amazon RDS) |
| インフラ | AWS(CloudFront、EC2、RDS、VPC、IAM、Systems Manager)、nginx、systemd |

## AWSの構成

```mermaid
flowchart TB
    user["利用者のブラウザ"]
    cf["CloudFront"]
    subgraph vpc["VPC(東京リージョン)"]
        subgraph public["パブリックサブネット"]
            subgraph ec2["EC2(Amazon Linux 2023)"]
                nginx["nginx :80"]
                web["Next.js :3000"]
                api["Spring Boot :8080"]
            end
        end
        subgraph private["プライベートサブネット"]
            rds[("RDS for MySQL")]
        end
    end
    user -->|HTTPS| cf
    cf -->|HTTP| nginx
    nginx -->|"/api/ 以外"| web
    nginx -->|"/api/"| api
    api -->|"TLS :3306"| rds
```

### 構成のねらい

- **入口をCloudFrontに絞る:** EC2のセキュリティグループは、CloudFrontからの80番だけを許可しています。利用者との通信はHTTPSです。
- **データベースを外に出さない:** RDSはプライベートサブネットに置き、EC2のセキュリティグループからの3306番だけを許可しています。
- **SSHを開けない:** サーバーにはSystems ManagerのSession Managerで接続するため、22番ポートも鍵ファイルも使いません。
- **秘密の値をコードに書かない:** DBのパスワードとJWTの秘密鍵は、EC2上のrootだけが読めるファイルに置いています。
- **パスワードの総当たりを防ぐ:** 同じユーザーで5回続けてログインに失敗すると、15分間ログインを止めます。
- **費用を抑える:** NATゲートウェイを使わず、RDSはシングルAZにしました。概算は1日約1.5ドルで、予算アラートも設定しています。

### 実際の設定

アカウント番号やIPアドレスを含む欄は、画像から消しています。

**VPC:** 2つのアベイラビリティーゾーンに、パブリックとプライベートのサブネットを1つずつ置いています。インターネットに出られるのはパブリックサブネットだけです。

![VPCのリソースマップ](docs/images/aws-vpc.png)

**CloudFront:** 利用者のアクセスを最初に受け、EC2へ渡します。

![CloudFrontのディストリビューションの設定](docs/images/aws-cloudfront.png)

**EC2:** パブリックサブネットに1台置き、Session Managerで接続するためのIAMロールを付けています。

![EC2インスタンスの概要](docs/images/aws-ec2.png)

**RDS:** 保存データは暗号化しています。

![RDSのインスタンスの設定](docs/images/aws-rds.png)

## つまずいた点と解決方法

| 起きたこと | 原因 | 対応 |
| --- | --- | --- |
| RDSに作成済みのセキュリティグループを設定できない | RDSを別のVPCに作っていた | 正しいVPCとサブネットグループを選んで作り直した |
| サーバー内の動作確認が404になる | nginxの設定がIPv4だけで、`localhost`がIPv6で解決されていた | IPv6でも受けるように設定を追加した |
| EC2を再開すると公開URLが開かなくなる | 停止と起動でEC2のパブリックDNSが変わる | CloudFrontのオリジンを新しい値に更新した |

## 今後の改善点

- CloudFrontとEC2の間もHTTPSにする
- DBのパスワードをSecrets Managerで管理し、自動で更新する
- EC2とRDSを複数のアベイラビリティーゾーンに置き、片方が止まっても動くようにする
- ビルドをGitHub Actions側で済ませ、反映中に画面が止まる時間をなくす

## ローカルで動かす

必要なもの: Java 17、Node.js 20.9以上、MySQL

1. MySQLで `CREATE DATABASE taskadmin;` を実行する
2. APIを起動する

   ```bash
   cd admin_backend
   cp .env.example .env   # DBの設定と、JWT_SECRET(openssl rand -hex 32 の値)を書く
   ./mvnw spring-boot:run
   ```

3. 別のターミナルで画面を起動し、http://localhost:3000/user/login を開く

   ```bash
   cd admin_front
   npm ci
   npm run dev
   ```

## AWS環境をコードから作る

公開中の環境は、AWSの画面から手作業で作りました。同じ構成を、CloudFormationのテンプレート [deploy/infrastructure.yaml](deploy/infrastructure.yaml) からまとめて作ることもできます。アプリの導入まで自動で進み、不要になったらスタックの削除でまとめて消せます。

手作業の環境から、EC2のIPアドレスを固定し、DBのパスワードをSecrets Managerで自動で作るように変えています。手順は [docs/cloudformation.md](docs/cloudformation.md) にあります。

## EC2へのデプロイ

Amazon Linux 2023のEC2で、次を実行します。初回だけ、RDSの接続先とパスワードを聞かれます。2回目以降は、最新の `main` を取り込んで入れ直します。

```bash
curl -fsSL https://raw.githubusercontent.com/YuzuriKobayashi998/TaskAdmin/main/deploy/setup.sh -o setup.sh
sudo bash setup.sh
```

初回は、公開URLを `/etc/taskadmin/api.env` の `CORS_ALLOWED_ORIGINS` に設定し、`sudo systemctl restart taskadmin-api` を実行します。

## テストと自動デプロイ

プルリクエストを作ると、GitHub ActionsがAPIのテスト(MySQL 8.4を使用)と画面のビルドを行います。`main` にマージすると、テストに通ったものをEC2へ自動で反映します。

- **アクセスキーを使わない:** GitHubとAWSをOIDCでつなぎ、実行のたびに短時間だけ有効な権限を受け取ります。
- **権限を絞る:** 使えるのは `main` ブランチからの実行だけで、できるのは決めておいたデプロイ処理を1台のEC2で動かすことだけです。
- **SSHを開けない:** EC2への指示はSystems Manager経由で送ります。

設定の手順は [docs/auto-deploy.md](docs/auto-deploy.md) にあります。

APIのテストを手元で動かすには、MySQLを起動して `admin_backend` で `./mvnw test` を実行します。テスト専用のDB `taskadmin_test` を自動で作るので、開発用のデータは変わりません。

## 開発の進め方

AWSの構築と運用は自分で行い、公開に向けたコードの修正、デプロイ用スクリプト、READMEの下書きにはClaude Codeを使いました。
