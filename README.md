# docs

ゼミの資料やマニュアルを GitHub Pages で公開するためのリポジトリです。

公開先：<https://yumachin2003.github.io/docs/>（ファイルのパスをそのまま後ろにつなげる。例：`zemi26/sakaki-map_deploy/index.html`）

## フォルダの構成

| 場所 | 中身 |
| --- | --- |
| `zemi25/`・`zemi26/` | その年度のゼミの資料（第何回かをファイル名にする。例：`23.html`、2回分なら `14_15.html`） |
| `zemi26/sakaki-map_deploy/` | 複数ページの資料（Quarto の book）は、フォルダごと置く |
| `archive/` | もう更新しない資料 |
| ルート | 年度に関係なく使う資料 |

- ファイル名やフォルダ名は英語の小文字にする（URLに日本語が入らないようにするため）。
- 置くのは Quarto でレンダリングした結果（`.html` や画像など）だけにする。元の `.qmd` は `.gitignore` で除外しているので、別の場所で管理する。

## `_config.yml`（Jekyll の設定）

GitHub Pages はファイルを公開する前に Jekyll を通す。Jekyll は名前が `_` で始まるファイルを公開しないので、Quarto の `_style.css` や `_script.js` がそのままでは 404 になり、スタイルやスクリプトが効かない。

そのため、ルートの `_config.yml` の `include` に、公開するファイル名を書いている。

```yaml
include:
  - _style.css
  - _script.js
exclude:
  - README.md
```

- ファイル名だけで書くと、どのフォルダにある同じ名前のファイルも公開される。
- `_` で始まる別の名前のファイルを足したときは、ここに書き足す。
- `exclude` の `README.md` は、このファイルを公開ページに出さないための設定。ルートには `index.html` がないので、外さないと Jekyll がこの README をサイトのトップ（`https://yumachin2003.github.io/docs/`）として公開してしまう。
- `.nojekyll` は置かない（置くと Jekyll が使われなくなり、`_config.yml` も読まれなくなる）。

## コミットメッセージ

```
<場所>: <何をしたか>
```

- `<場所>` は変更したフォルダ名（`zemi26` など）。ルートのファイルや設定を変えたときは `root`。
- `<何をしたか>` は日本語で、「〜の追加」「〜の更新」のように書く。

例：

```
zemi26: 第23回資料の追加
zemi26: 第18・19回資料の更新、第20回資料の追加
root: _config.ymlで_style.cssと_script.jsを公開する
```
