# 自動デプロイの設定手順

`main` にマージすると、テストのあとEC2へ自動で反映されるようにします。所要時間は15分ほどです。追加の料金はかかりません。

## しくみ

```mermaid
sequenceDiagram
    participant G as GitHub Actions
    participant I as AWS IAM
    participant S as Systems Manager
    participant E as EC2
    G->>G: テストとビルド
    G->>I: 「このリポジトリのmainです」という証明を出す(OIDC)
    I-->>G: 短時間だけ有効な権限を渡す
    G->>S: デプロイ処理 taskadmin-deploy の実行を頼む
    S->>E: 実行する
    E->>E: 最新のmainを取得、ビルド、再起動、動作確認
    E-->>G: 結果
```

AWSのアクセスキーをGitHubに保存しないので、鍵が漏れる心配がありません。

## 始める前に

- [CloudFormationの手順](cloudformation.md) で環境を作り、公開URLが開くことを確認します。
- スタック `taskadmin` の「出力」タブにある `InstanceId`(`i-` で始まる値)を控えます。
- この手順のファイルが `main` にマージされていることを確認します。

## 1. AWS側の設定を作る

必要な設定は [deploy/github-actions.yaml](../deploy/github-actions.yaml) にまとめてあります。CloudFormationに読み込ませると、次の3つができます。

| できるもの | 役割 |
| --- | --- |
| IDプロバイダー | GitHubの証明をAWSが受け入れるための登録 |
| ロール `taskadmin-github-deploy` | GitHub Actionsが一時的に使う権限。`main` からの実行だけが使える |
| SSMドキュメント `taskadmin-deploy` | EC2で実行してよい処理。内容は固定 |

1. [deploy/github-actions.yaml](../deploy/github-actions.yaml) を開き、右上のダウンロードボタンで保存します。
2. AWSに `admin_user` でログインし、右上のリージョンが「東京」であることを確認します。
3. [CloudFormation](https://ap-northeast-1.console.aws.amazon.com/cloudformation/home?region=ap-northeast-1#/stacks/create) のスタック作成画面を開きます。
4. 「既存のテンプレートを選択」と「テンプレートファイルのアップロード」を選び、保存したファイルを指定して「次へ」を押します。
5. スタック名に `taskadmin-github-actions` と入力し、`InstanceId` で控えた値と同じものを選んで「次へ」を押します。手作業で作ったEC2が残っていると、同じ名前 `taskadmin-server` が2つ並ぶので、名前ではなく値で見分けます。
6. オプションは変更しません。一番下の「IAMリソースが作成される場合があることを承認します」にチェックを入れて「次へ」を押し、確認画面で「送信」を押します。
7. 状態が `CREATE_COMPLETE` になるまで1〜2分待ちます。
8. 「出力」タブの `DeployRoleArn` の値をコピーします。

IAMの画面でロール `taskadmin-github-deploy` を開き、「信頼関係」(誰が使えるか)と「許可」(何ができるか)を見ておくと、権限のしくみがよくわかります。

## 2. GitHubに値を登録する

[Settings → Secrets and variables → Actions](https://github.com/YuzuriKobayashi998/TaskAdmin/settings/secrets/actions) を開きます。

「Secrets」タブの「New repository secret」で2つ登録します。

| Name | Secret |
| --- | --- |
| `AWS_DEPLOY_ROLE_ARN` | コピーした `DeployRoleArn` の値 |
| `EC2_INSTANCE_ID` | 控えた `InstanceId` の値 |

「Variables」タブの「New repository variable」で1つ登録します。これが自動デプロイのスイッチです。

| Name | Value |
| --- | --- |
| `DEPLOY_ENABLED` | `true` |

## 3. 動かしてみる

1. [Actions → テストとデプロイ](https://github.com/YuzuriKobayashi998/TaskAdmin/actions/workflows/ci.yml) を開き、「Run workflow」を `main` のまま押します。
2. 「APIのテスト」「画面のチェックとビルド」「EC2へ反映」の順に進みます。EC2でのビルドに5〜10分かかります。
3. 3つとも緑になったら、公開URLを開いてログインできることを確認します。

次からは、プルリクエストをマージするだけで反映されます。反映中の5〜10分は公開URLが使えません。

## EC2を止めるとき

GitHubの変数 `DEPLOY_ENABLED` を `false` にします。`true` のままEC2を止めると、マージするたびに「EC2へ反映」が失敗します(テストの結果には影響しません)。

## EC2が作り直されたとき

環境のスタックを更新してEC2が作り直されると、`InstanceId` が変わります。新しい値で、スタック `taskadmin-github-actions` のパラメータと、GitHubの `EC2_INSTANCE_ID` を更新します。

## うまくいかないとき

| 表示 | 確認すること |
| --- | --- |
| 「EC2へ反映」がスキップされる | 変数 `DEPLOY_ENABLED` が `true` か |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` | `AWS_DEPLOY_ROLE_ARN` の値が正しいか、`main` から実行したか |
| EC2に指示を送れませんでした | EC2が起動しているか、`EC2_INSTANCE_ID` が正しいか。起動した直後なら数分待つ |
| 反映に失敗しました | その上に出ているログの最後。ビルドの失敗なら、元のサービスを起動し直しています |

## 片付け

公開を終えるときは、CloudFormationで `taskadmin-github-actions` を選んで「削除」を押すと、作った3つがまとめて消えます。GitHubの `DEPLOY_ENABLED` も `false` にします。
