import {outcomeWeights,effectWeights} from './draw-settings.js';
// コンテンツ差し替え用。抽選のロジックとは独立。
export const config = {
  title: 'ちび猫みくじ',
  titleImage: './assets/title.webp',
  credit: '@chibineko_cyan',
  logoImage: './assets/labels/logo.webp',
  cookieName: 'mikuji_prototype_v1',
  timeZone: 'Asia/Tokyo',
  maxRetries: 2,
  copy: {
    start: 'うんだめしにゃ！',
    draw: 'どんな運勢かにゃ？',
    reveal: '運勢を見るにゃ',
    share: '結果をシェア',
    retry: 'もう一度引くにゃ',
  },
  fortuneCategories: ['健康','学問','仕事','金運','対人','旅行'],
  // 12/28に作成した運勢草案と、12/29〜1/1に作成したイラスト。
  // 本番の初期重みは draw-settings.js で管理。開発メニューはテスト専用。
  outcomes: [
    {
      id:'01', label:'大大吉', weight:outcomeWeights['01'], image:'./assets/daidaikichi.webp', labelImage:'./assets/labels/daidaikichi.webp',
      detail:'幸せが大爆発にゃ！ もう誰にも止められないにゃ〜！',
      detailPhrases:['幸せが大爆発にゃ！ ','もう誰にも止められないにゃ〜！'],
      fortunes:['踊っちゃうくらい元気いっぱいだにゃ！','すごい発明ができちゃいそうな予感にゃ！','突っ走るにゃ！怒られてもへこたれないにゃ！','プレミアムなミルクの予感にゃ！','おそばにちび猫ちゃんがついてるにゃ！','素敵な猫に会えるにゃ！'],
      // 長文だけ意味のまとまりを指定。各要素をつなげると元の運勢文になります。
      fortunePhrases:[
        ['踊っちゃうくらい','元気いっぱいだにゃ！'],
        ['すごい発明が','できちゃいそうな','予感にゃ！'],
        ['突っ走るにゃ！','怒られても','へこたれないにゃ！'],
        ['プレミアムなミルクの','予感にゃ！'],
        ['おそばに','ちび猫ちゃんが','ついてるにゃ！'],
        ['素敵な猫に','会えるにゃ！'],
      ],
      lucky:'プレミアムなミルク',
    },
    {
      id:'02', label:'大吉', weight:outcomeWeights['02'], image:'./assets/daikichi.webp', labelImage:'./assets/labels/daikichi.webp',
      detail:'いいことが待ってる気がするにゃ！',
      fortunes:['軽やかに過ごせそう','知識がぐんぐん広がる','頑張りが実を結びそう','お得な発見があるかも','素敵なご縁の予感','楽しい寄り道が吉'],
      lucky:'お守り',
    },
    {
      id:'03', label:'中吉', weight:outcomeWeights['03'], image:'./assets/chukichi.webp', labelImage:'./assets/labels/chukichi.webp',
      detail:'いつもの一日にも幸せはあるにゃ',
      fortunes:['自分のペースが吉','コツコツが実になる','丁寧な作業に福あり','上手なお買い物ができそう','優しい言葉が福を呼ぶ','のんびりお散歩が吉'],
      lucky:'温かいお茶',
    },
    {
      id:'04', label:'にゃん吉', weight:outcomeWeights['04'], image:'./assets/nyankichi.webp', labelImage:'./assets/labels/nyankichi.webp',
      detail:'幸せは、にゃんとやってくるにゃ！',
      fortunes:['笑顔で元気にゃ','好奇心を大切に','楽しむ気持ちが吉','小さな福が舞い込むかも','笑顔で仲良しに','猫に会えるかも？'],
      lucky:'猫グッズ',
    },
    {
      id:'05', label:'肉球吉', weight:outcomeWeights['05'], image:'./assets/nikukyukichi.webp', labelImage:'./assets/labels/nikukyukichi.webp',
      detail:'小さな一歩が、大きな幸せにつながるにゃ！',
      fortunes:['気分転換のお散歩が吉','新しいことに挑戦','最初の一歩に福あり','工夫がお得につながる','自分から挨拶してみよう','新しい道を歩いてみよう'],
      lucky:'お気に入りの靴',
    },
    {
      id:'06', label:'チョコチップ吉', weight:outcomeWeights['06'], image:'./assets/chocochipkichi.webp', labelImage:'./assets/labels/chocochipkichi.webp',
      detail:'小さな幸せがいっぱい散りばめられてるにゃ！',
      detailPhrases:['小さな幸せがいっぱい','散りばめられてるにゃ！'],
      fortunes:['ほっとひと息が吉','小さな知識が宝物に','積み重ねが成果につながる','嬉しいお得が見つかりそう','ちょっとした気遣いが吉','掘り出し物に出会うかも'],
      lucky:'チョコチップクッキー',
    },
    {
      id:'07', label:'プリン吉', weight:outcomeWeights['07'], image:'./assets/purinkichi.webp', labelImage:'./assets/labels/purinkichi.webp',
      detail:'頑張った自分にご褒美にゃ！',
      fortunes:['美味しく楽しく過ごそう','楽しみながら覚えると吉','頑張った分だけ満足感','自分へのご褒美が吉','美味しいものを分け合おう','素敵なお店が見つかりそう'],
      lucky:'プリン',
    },
    {
      id:'08', label:'すやすや吉', weight:outcomeWeights['08'], image:'./assets/suyasuyakichi.webp', labelImage:'./assets/labels/suyasuyakichi.webp',
      detail:'頑張らない時間も大切にゃ〜',
      fortunes:['ゆったり休む時間に福あり','休憩で気分もすっきり','自分のペースを大切に','おうち時間で満足にゃ','穏やかな時間を過ごそう','癒やしの場所が吉'],
      lucky:'ふわふわの枕',
    },
    {
      id:'09', label:'ひらめき吉', weight:outcomeWeights['09'], image:'./assets/hiramekikichi.webp', labelImage:'./assets/labels/hiramekikichi.webp',
      detail:'にゃっ！いいこと思いついたにゃ！',
      fortunes:['好奇心で気分も弾む','素敵なひらめきの予感','新しいアイデアに福あり','賢い工夫が役に立つ','楽しい話題が見つかる','知らない世界を発見'],
      lucky:'ノート',
    },
    {
      id:'10', label:'きらきら吉', weight:outcomeWeights['10'], image:'./assets/kirakirakichi.webp', labelImage:'./assets/labels/kirakirakichi.webp',
      detail:'あなたの素敵なところ、きっと輝くにゃ！',
      fortunes:['気持ちよく過ごせそう','得意なことが伸びる予感','あなたらしさが輝く','努力が実を結びそう','魅力が伝わる一日','素敵な景色に出会えそう'],
      lucky:'お気に入りのペン',
    },
    {
      id:'11', label:'なかよし吉', weight:outcomeWeights['11'], image:'./assets/nakayoshikichi.webp', labelImage:'./assets/labels/nakayoshikichi.webp',
      detail:'優しい気持ちは、きっと届くにゃ♡',
      fortunes:['楽しい会話で心も元気','教え合うと理解が深まる','助け合いに福あり','素敵な贈り物の予感','心温まるご縁がありそう','大切な人とのお出かけが吉'],
      lucky:'ハートの小物',
    },
    {
      id:'12', label:'わくわく吉', weight:outcomeWeights['12'], image:'./assets/wakuwakukichi.webp', labelImage:'./assets/labels/wakuwakukichi.webp',
      detail:'今日はどんな楽しいことが待ってるかにゃ？',
      fortunes:['楽しいお出かけで気分爽快','体験が新しい学びに','いつもと違う発想が吉','思わぬ掘り出し物の予感','新しい出会いが楽しみ','素敵な冒険が待ってるにゃ'],
      lucky:'リュックサック',
    },
  ],
  // 結果を先に抽選し、適格な演出の重みから独立抽選。確定演出は大大吉のみ。
  effects: [
    {id:'normal', weight:effectWeights.normal, duration:5040, fallbackDuration:1400, caption:'', video:'./assets/videos/normal.mp4', poster:'./assets/videos/normal.jpg'},
    {id:'rare', weight:effectWeights.rare, duration:5040, fallbackDuration:1900, caption:'レア演出', video:'./assets/videos/rare.mp4', poster:'./assets/videos/rare.jpg'},
    {id:'confirmed', weight:effectWeights.confirmed, duration:8040, fallbackDuration:1550, caption:'大大吉確定演出', video:'./assets/videos/confirmed.mp4', poster:'./assets/videos/confirmed.jpg', eligibleOutcomeIds:['01']},
  ],
};
