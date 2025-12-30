import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './App.css';

// APIキー設定
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY; 

function App() {
  const [topic, setTopic] = useState<string>('');
  const [mode, setMode] = useState<string>('normal');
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

      let modeInstruction = '';
      if (mode === 'promotion') {
        modeInstruction = '集客モード: 自作ツール「レポカン」か「Note」への誘導リンクを必ず入れること。';
      } else if (mode === 'tech') {
        modeInstruction = '技術モード: React, Gemini, 個人開発などの技術ワードを盛り込むこと。';
      } else {
        modeInstruction = '通常モード: 親しみやすい共感ネタにすること。宣伝はしない。';
      }

      // プロンプトを工夫して、JSON形式で返させる（高度なテクニック）
      const prompt = `
        あなたは学生エンジニア「あっきー」です。
        以下の条件でThreads投稿を作成し、JSON形式で出力してください。

        【テーマ】: ${topic}
        【モード】: ${modeInstruction}

        【出力フォーマット】
        必ず以下のJSON形式のみを返してください（Markdown記法は不要）。
        {
          "post_text": "ここに140文字以内の投稿文（ハッシュタグ含む）",
          "image_prompt": "この投稿に添付する画像の生成用プロンプト（英語で、具体的かつ高品質な描写）"
        }
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

      // JSONの整形（余計な文字が入る場合があるため除去）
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

  return (
    <div className="container">
      <h1 className="title">🚀 Threads Maker v3</h1>
      
      <div className="input-area">
        <select value={mode} onChange={(e) => setMode(e.target.value)} className="mode-select">
          <option value="normal">🔰 通常モード</option>
          <option value="promotion">💰 集客モード</option>
          <option value="tech">😎 技術モード</option>
        </select>
        <input
          type="text"
          placeholder="今日のネタを入力..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="topic-input"
        />
        <button onClick={generatePost} disabled={loading} className="generate-btn">
          {loading ? 'AIが思考中...' : '生成する ✨'}
        </button>
      </div>

      <div className="output-area">
        {/* スマホ風プレビュー画面 */}
        <div className="phone-mockup">
          <div className="threads-header">
            <div className="avatar"></div>
            <div className="user-info">
              <span className="username">ackey_dev</span>
              <span className="time">今</span>
            </div>
            <div className="menu-icon">...</div>
          </div>
          <div className="threads-body">
            {loading ? <div className="skeleton-text"></div> : postText || 'ここにプレビューが表示されます'}
          </div>
          <div className="threads-icons">
            <span>❤️</span> <span>💬</span> <span>🔄</span> <span>✈️</span>
          </div>
        </div>

        {/* コピー用エリア */}
        {postText && (
          <div className="actions">
            <button onClick={() => navigator.clipboard.writeText(postText)} className="copy-btn">
              投稿文をコピー
            </button>
            
            <div className="prompt-box">
              <h4>🎨 AI画像生成用プロンプト</h4>
              <p>{imagePrompt}</p>
              <button onClick={() => navigator.clipboard.writeText(imagePrompt)} className="copy-sub-btn">
                プロンプトをコピー
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;