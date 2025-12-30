import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './App.css';

// APIキー (Vercelの環境変数)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY; 

function App() {
  const [topic, setTopic] = useState<string>('');
  const [mode, setMode] = useState<string>('general');
  const [postText, setPostText] = useState<string>('');
  const [imagePrompt, setImagePrompt] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const generatePost = async () => {
    if (!API_KEY) return alert('APIキーが設定されていません！');
    if (!topic) return alert('テーマを入力してください！');

    setLoading(true);
    setPostText('');
    setImagePrompt('');

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const strategy = getModeStrategy(mode);

      // ★ここを修正：男言葉になるように強力に指示
      const systemPrompt = `
        あなたはSNS運用を行う男子大学生エンジニア「あっきー」です。
        ユーザーが入力した【テーマ】を元に、SNS（Threads）投稿を作成してください。

        【重要：キャラクター設定】
        - **性別:** 男性
        - **一人称:** 「僕」または「俺」（文脈に合わせて使い分け）
        - **口調:** 男子大学生らしい、勢いのある話し方。
          - OK: 「〜だ」「〜だよな」「〜じゃん」「〜すぎる」「マジで」
          - NG: 「〜だわ」「〜かしら」「〜のよ」「ですます調（丁寧すぎるのはNG）」

        【選択されたモードと戦略】
        ${strategy}

        【共通ルール】
        1. **「感情」を言語化する**
           - 事実ではなく、その時のリアルな感情（焦り、ドヤ顔、絶望など）を書く。
        2. **構成**
           - 改行を適度に入れて読みやすくする。
           - 絵文字は使いすぎない（男らしくシンプルに）。

        【出力フォーマット】
        JSON形式のみで出力してください（Markdown記法不要）。
        {
          "post_text": "投稿本文（140字以内）",
          "image_prompt": "投稿のインプレッションを上げる画像の生成プロンプト（英語）"
        }
      `;

      const prompt = `
        ${systemPrompt}
        
        【今日のテーマ】: ${topic}
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const json = JSON.parse(text);
      setPostText(json.post_text);
      setImagePrompt(json.image_prompt);

    } catch (error) {
      console.error('Error:', error);
      alert('生成に失敗しました。もう一度試してください。');
    } finally {
      setLoading(false);
    }
  };

  const getModeStrategy = (mode: string) => {
    switch (mode) {
      case 'general':
        return `
          【☕️ 日常 × 誰でも共感モード】
          - **ターゲット:** 一般層。専門用語禁止。
          - **戦略:** 男子大学生のリアルな日常。「腹減った」「眠い」「ダルい」などの素直な感情を、クスッと笑える表現にする。
          - **口調例:** 「〜なんだけど」「〜すぎて笑う」「マジ勘弁」
          - **ハッシュタグ:** #日常 #大学生 #あるある
        `;
      case 'engineer_daily':
        return `
          【💻 日常 × エンジニア共感モード】
          - **ターゲット:** エンジニア仲間。
          - **戦略:** 日常をシステム用語でボヤく。「俺の脳内メモリ不足してる」「起床処理バグった」など。
          - **口調例:** 「〜だわ（禁止）→ 〜なんだけど」「〜よ（禁止）→ 〜だろ」
          - **ハッシュタグ:** #エンジニアの日常 #個人開発
        `;
      case 'tech':
        return `
          【📚 技術 × 有益モード】
          - **ターゲット:** 学びたい人。
          - **戦略:** 兄貴肌で「これ知っとくと便利だぞ」と教えるスタンス。
          - **口調例:** 「〜してみて」「〜がおすすめ」
          - **ハッシュタグ:** #プログラミング #React #便利ツール
        `;
      case 'promotion':
        return `
          【💰 集客 × 誘導モード】
          - **ターゲット:** 悩んでる学生。
          - **戦略:** 「俺も苦労したけど、これ使ったら楽になった」という実体験ベースで、自作ツール「レポカン(https://repokan.com)」やNoteを紹介する。
        `;
      default:
        return '';
    }
  };

  return (
    <div className="container">
      <h1 className="title">🚀 Buzz Maker v4.2</h1>
      
      <div className="input-area">
        <select value={mode} onChange={(e) => setMode(e.target.value)} className="mode-select">
          <option value="general">☕️ 日常 (一般向け/男口調)</option>
          <option value="engineer_daily">💻 日常 (エンジニア/男口調)</option>
          <option value="tech">📚 技術 (有益/兄貴肌)</option>
          <option value="promotion">💰 集客 (誘導/実体験)</option>
        </select>
        <input
          type="text"
          placeholder="ネタを入力（例：腹減った、エラー消えた、彼女欲しい）"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="topic-input"
        />
        <button onClick={generatePost} disabled={loading} className="generate-btn">
          {loading ? '生成中...' : '生成する 👊'}
        </button>
      </div>

      <div className="output-area">
        <div className="phone-mockup">
          <div className="threads-header">
            <div className="avatar"></div>
            <div className="user-info">
              <span className="username">ackey_dev</span>
              <span className="time">今</span>
            </div>
          </div>
          <div className="threads-body">
            {loading ? <div className="skeleton-text"></div> : postText || 'ここにプレビューが表示されます'}
          </div>
          <div className="threads-icons">
            <span>❤️</span> <span>💬</span> <span>🔄</span> <span>✈️</span>
          </div>
        </div>

        {postText && (
          <div className="actions">
            <button onClick={() => navigator.clipboard.writeText(postText)} className="copy-btn">
              投稿をコピー
            </button>
            <div className="prompt-box">
              <h4>🎨 画像プロンプト</h4>
              <p>{imagePrompt}</p>
              <button onClick={() => navigator.clipboard.writeText(imagePrompt)} className="copy-sub-btn">
                コピー
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;