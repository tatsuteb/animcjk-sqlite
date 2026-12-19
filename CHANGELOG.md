# 変更履歴 / Changes

## 日本語データ / Japanese data v1.0.0

- 2026-12-19　変換・検証・梱包・テスト用の独自コードにMITライセンスを明記。字形データ、SQLite DB、補正情報にはArphic Public Licenseを適用。DBと補正情報の内容は変更していない。
- 2026-12-18　表示順の変更48字、書体別の画数9字、書体差を許容する218字・273画を corrections.json に記録。DBの画順と座標は変更していない。
- 2026-12-17　graphicsJa.txt を SQLite に変換。y′ = 900 − y とし、二次ベジェを三次ベジェに変換（制御点は小数6桁まで）。中心線長を計算し、出典と変更通知を格納した。

- 2026-12-19　Specified MIT for the original conversion, validation, packaging and test code and the Arphic Public License for the glyph data, SQLite database and corrections. The database and corrections are unchanged.
- 2026-12-18　Recorded 48 display order changes, nine stroke count pairs and 273 comparison exceptions across 218 characters in corrections.json. The database retains its original stroke order and geometry.
- 2026-12-17　Converted graphicsJa.txt to SQLite, applied y′ = 900 − y, converted quadratic curves to cubics (control points rounded to six decimal places), computed median lengths and embedded attribution and modification notices.

[animCJK graphicsJa.txt](https://github.com/parsimonhi/animCJK/blob/5bcfadee2ecdea8f87bea22fef6985017b116191/graphicsJa.txt) · SHA-256 `60d53220b3b09935c912a8cf1b7d3ba256af0803b7b0abb3b1bb1ba5f1c3e795`
