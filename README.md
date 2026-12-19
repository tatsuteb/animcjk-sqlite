# animcjk-sqlite · 日本語データ v1.0.0

[English](README.en.md) · [変更履歴](CHANGELOG.md)

[animCJK 日本語版](https://github.com/parsimonhi/animCJK/tree/5bcfadee2ecdea8f87bea22fef6985017b116191) の graphicsJa.txt から、楷書体の筆順再生となぞり書き用の SQLite DB を生成する。辞書やアプリの非公開データは不要。7,368件のうち、全角スペース（U+3000）は0画。残る7,367件に部品や基本筆画を含む計87,562画を収録する。

## 配布用ZIPの検証

ZIPと同じ場所に .sha256 ファイルを置いて実行する。

```sh
shasum -a 256 -c animcjk-ja-v1.0.0.zip.sha256
unzip animcjk-ja-v1.0.0.zip -d animcjk-ja
cd animcjk-ja
shasum -a 256 -c SHA256SUMS
```

## ソースプロジェクトからの再生成

配布用ZIPに変換プログラムは含めない。ZIP生成には Info-ZIP の zip と unzip も使用する。

Node.js 24.22.1 と npm で検証。Node.js 組み込みの SQLite と TypeScript 実行機能を使用する。

```sh
npm ci
npm run fetch
npm run package
```

fetch は固定コミットの入力を取得して SHA-256 を検査する。取得後はオフラインで作業可能。package は check 後に dist/ にZIPと外部チェックサムを作成し、展開内容を照合する。check は型検査、単体テスト、生成、読み取り専用での再検証を行う。生成のみなら npm run build、既存の出力の再検証は npm run verify。検証には data/graphicsJa.txt が必要。

dist/animcjk.sqlite3 と同じディレクトリにライセンス原文と SHA256SUMS を出力する。data/ と dist/ は Git 管理対象外。入力を更新するときは src/source.ts のコミットとハッシュ、原文、検証件数、変更日と変更内容を合わせて見直す。

## スキーマ v1

- glyphs の主キー codepoint は Unicode スカラーの整数値。literal は文字そのもの。stroke_count は画数。互換漢字を正規化せず照合する。
- strokes の主キーは codepoint と1始まりの stroke_no。outline は塗りつぶし用の閉じた SVG パス（M/C/Z）。複数の輪郭を持つ画もある。median は始筆から終筆へ向かう中心線（M/L）。length は中心線の折れ線長。
- attribution に変更通知、入力URL、入力 SHA-256、APL 原文、上流の COPYING を格納する。

```sql
SELECT stroke_no, outline, median, length
FROM strokes WHERE codepoint = unicode('角') ORDER BY stroke_no;
```

座標系は左上原点の 1024 × 1024。上流座標の y を 900 − y に変換済み。負の値も保持する。再生では各画の輪郭内で中心線に沿って表示し、練習では同じ座標変換で中心線と入力を比較する。上流の画順を保持しており、他の筆順資料との一致や描画・判定の品質は別途確認が必要。

## 表示用の補正情報

corrections.json の databaseSHA256 とDBのSHA-256が一致する場合だけ使用する。キーはUnicodeスカラー1つで、画番号はすべて1始まり。標準書体の座標は含まない。

1. distinctCounts（9字）は標準と楷書体の画数の組を確認し、楷書体の全画を元の順に使う。画同士の対応付けは行わない。
2. その他の字で sourceOrders（48字）に指定があれば、配列の先頭から順に元の画番号を引く。「獲」の表示11〜13画目は元の13、11、12画目。輪郭・中心線・長さをまとめて移し、表示番号を振り直す。指定のない字は元の順を保つ。
3. differences（218字・273画）は、標準書体との照合で位置・方向・形状の差を許容する**並べ替え後**の画番号。座標や順序の変更はない。「篋・簓・謔」は並べ替えと書体差の両方に該当する。

## ライセンスと出典

- **MIT** — ソースリポジトリの `src/` と `test/` にある独自のTypeScriptコード（変換・検証・梱包・テスト）。全文はリポジトリ直下の `LICENSE` に収録。
- **Arphic Public License（APL、Arphic-1999）** — 日本語字形データ、生成した `animcjk.sqlite3`、筆順補正情報 `corrections.json`。原文 `ARPHICPL.TXT` と上流の通知 `COPYING.txt` はリポジトリの `licenses/` とデータZIPの直下に収録。

AnimCJK project © 2016–2026 FM&SH。Arphic PL KaitiM GB / Big5、Make Me a Hanzi 由来。上流の [Arphic Public License](https://github.com/parsimonhi/animCJK/blob/5bcfadee2ecdea8f87bea22fef6985017b116191/licenses/APL/english/ARPHICPL.TXT) と[配布条件](https://github.com/parsimonhi/animCJK/blob/5bcfadee2ecdea8f87bea22fef6985017b116191/licenses/COPYING.txt)も参照。原文は改変せずに同梱する。

2026-12-17 に日本語字形データを SQLite 化し、上下座標を反転、二次ベジェを三次ベジェに変換（制御点は小数6桁まで）、中心線長を計算した。

APLの条件に従って複製・改変・再配布できる。ARPHICPL.TXT は変更せず、COPYING.txt とともに保持する。改変した各ファイルには日付と変更内容を明示し、改変物全体を同じ条件で第三者が取得できるようにする。適用法令の範囲内でデータは無保証。詳細は同梱の原文を参照。
