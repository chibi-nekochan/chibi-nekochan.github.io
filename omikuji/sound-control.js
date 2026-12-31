// 音声の初期値はOFF。抽選回数のCookieと別管理（翌日・回数リセット後も維持）。
export function createSoundPreference(storage,key){
  let enabled=false;
  try{enabled=storage?.getItem(key)==='on';}catch{/* 保存不可でも現在のページで操作できる */}
  return {
    get enabled(){return enabled;},
    setEnabled(value){
      enabled=value===true;
      try{storage?.setItem(key,enabled?'on':'off');}catch{}
      return enabled;
    },
  };
}
export function effectiveSoundEnabled(preference,video){
  return video ? !video.muted : preference.enabled;
}
export function applyVideoSound(video,enabled){
  video.defaultMuted=!enabled;
  video.muted=!enabled;
}
