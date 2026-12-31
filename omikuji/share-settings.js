// SNS投稿用の設定はここだけを変更すればOK。管理画面からの書き換えはできません。
export const shareSettings = {
  // 利用できる差し込み：{title} {fortune} {detail} {lucky} {credit}
  postText: 'ちび猫みくじを引いたにゃ！🐾\n結果は【{fortune}】でした✨\n\n#ちび猫ちゃん #ちび猫みくじ\n@chibineko_cyan',
  // 正式告知ポストのURLを入れる。空欄の間はサイト自身のURL。
  announcementUrl: 'https://x.com/chibineko_cyan/status/2138777469675344132?Ob=O_0SkuqxAturfZ8qw2Q',
  // 共有用の結果画像にのみ記載するSNS投稿許諾。
  imagePermission: 'この結果画像はSNS投稿OKです',
};

export function formatShareText(settings,config,outcome){
  const values={title:config.title,fortune:outcome.label,detail:outcome.detail||'',lucky:outcome.lucky||'',credit:config.credit||''};
  return settings.postText.replace(/\{(title|fortune|detail|lucky|credit)\}/g,(_,key)=>values[key]);
}
