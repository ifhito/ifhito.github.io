# Digital Meishi — HOTAKE (Rust + WebAssembly 版)

**Rust + WebAssembly (`wasm32-unknown-unknown`)** で構築されたプレイリーカード風デジタル名刺＆リンク集ページです。  
アセット難読化生成・WASMカスタムセクション除去（`strip`）・単体／結合テストまで **すべて純粋な Rust のみ（外部クレート依存ゼロ）** で構成されています。

> **バックアップ（従来の HTML / CSS / JS 版）**  
> 万が一元の JS 実装に戻したい場合に備えて、`js-backup/` ディレクトリに完全動作する JS 版一式をそのまま保存しています。

---

## 主な操作・仕様

- **デフォルト消音（音OFF）**：初期状態は音が出ない設定（`🔇`）です。名刺画面・ゲーム画面どちらの `🔇 / 🔊` ボタンからでも効果音 ON / OFF を切り替えられます（状態は両画面で同期されます）。
- **タップ / クリック**：両面3D名刺カードを裏返し（表面 ⇄ 裏面）
- **裏面カテゴリ選択**：`趣味` / `コネクト` / `テック` をタップするとカードが上へスライドしてリンク一覧を展開
- **手前（下方向）に引く**：現在のページ URL をクリップボードへコピー
- **奥（上・横方向）へ3回弾く**：隠し3Dミニゲームがアンロック（解放時のみ秘密のDOM要素を動的マウントし、終了時にアンマウント）

---

## ディレクトリ構成

- `index.html` / `loader.js` / `core.wasm` — 公開される最小シェル・ブリッジ・コンパイル済みWASM
- `profile.json` — プロフィール＆リンク設定（公開サイトの `_site/` には含まれず、ビルド時にXOR暗号化されてWASMへ埋め込まれます）
- `wasm-core/` — WebAssembly コアクレート（UI状態管理・消音同期・ジェスチャー判定・3D物理＆描画コマンド生成 + モックホストを用いた単体・結合テスト）
- `wasm-tools/` — Rust 製ビルド＆ストリップ CLI クレート
  - `build-assets`：Rust 製 JSON パーサ・CSS ミニファイア・XOR ストリーム暗号化により `profile.json` から `wasm-core/src/assets.rs` を生成
  - `strip`：WASM バイナリの LEB128 セクションを解析し、カスタムセクション（シンボル・デバッグ情報等）を除去
- `js-backup/` — バックアップ用の純粋 HTML / CSS / JS 版一式

---

## テスト実行・ローカル再ビルド手順

### 1. Rust テストスイートの実行

`wasm-tools`（JSON解析・CSS圧縮・XOR暗号化・WASMストリップのテスト）および `wasm-core`（初期消音・名刺/HUD間の消音切替同期・裏返し・カテゴリ展開・手前引きURLコピー・3回フリックでの動的DOMマウント・人型シルエット当たり判定＆ヘッドショット計算・Canvas描画コマンド整合性テスト）を実行できます：

```bash
cargo test --manifest-path wasm-tools/Cargo.toml
cargo test --manifest-path wasm-core/Cargo.toml
```

### 2. WASM の再ビルド & ストリップ

`profile.json` や Rust コードを更新した後にローカルで `core.wasm` を再生成する場合：

```bash
cargo run --manifest-path wasm-tools/Cargo.toml --release -- build-assets profile.json wasm-core/src/assets.rs
cargo build --manifest-path wasm-core/Cargo.toml --target wasm32-unknown-unknown --release
cargo run --manifest-path wasm-tools/Cargo.toml --release -- strip wasm-core/target/wasm32-unknown-unknown/release/core.wasm core.wasm
```

### 3. ローカルサーバーでの動作確認

```bash
python3 -m http.server 8000
```

- **Rust + WASM 版**：`http://localhost:8000/`
- **JS バックアップ版**：`http://localhost:8000/js-backup/`

---

## GitHub Actions での公開（GitHub Pages）

`main` ブランチへ push すると、GitHub Actions 上で自動的に `wasm-tools` と `wasm-core` の全テスト（`cargo test`）を実行したうえで `core.wasm` をビルド・ストリップし、`index.html` / `loader.js` / `core.wasm` のみを **GitHub Pages** へデプロイします。
