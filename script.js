const profiles = [
  {
    id: 1,
    name: 'Kenji',
    age: 27,
    distance: '5km',
    bio: 'IT系でエンジニアしてます。休日はジムに行ったり、映画を見たりして過ごしてます。',
    image: 'profile_2.png',
    tags: ['筋トレ', '映画', 'ドライブ']
  },
  {
    id: 2,
    name: 'Sho',
    age: 28,
    distance: '3km',
    bio: '商社勤務です。カフェ巡りが趣味なので、美味しいコーヒー飲みにいきませんか？',
    image: 'profile_4.png',
    tags: ['カフェ巡り', '旅行', 'ワイン']
  },
  {
    id: 3,
    name: 'Takuya',
    age: 25,
    distance: '2km',
    bio: '休日はだいたい公園でランニングしてます！アクティブな人が好きです。',
    image: 'profile_5.png',
    tags: ['ランニング', 'アウトドア', 'ビール']
  }
];

const cardStack = document.getElementById('card-stack');
const btnPass = document.getElementById('btn-pass');
const btnLike = document.getElementById('btn-like');
const btnSuper = document.getElementById('btn-super');
const matchOverlay = document.getElementById('match-overlay');

const tabDiscover = document.querySelectorAll('.button-pill-tab')[0];
const tabMatches = document.querySelectorAll('.button-pill-tab')[1];
const matchesContainer = document.getElementById('matches-list-container');
const matchesList = document.getElementById('matches-list');
const actionBar = document.getElementById('action-bar');

let matchedProfiles = [];

tabDiscover.addEventListener('click', () => {
  tabDiscover.classList.add('button-pill-tab-active');
  tabMatches.classList.remove('button-pill-tab-active');
  cardStack.style.display = 'flex';
  actionBar.style.display = 'flex';
  matchesContainer.style.display = 'none';
});

tabMatches.addEventListener('click', () => {
  tabMatches.classList.add('button-pill-tab-active');
  tabDiscover.classList.remove('button-pill-tab-active');
  cardStack.style.display = 'none';
  actionBar.style.display = 'none';
  matchesContainer.style.display = 'flex';
  renderMatchesList();
});

function renderMatchesList() {
  matchesList.innerHTML = '';
  if (matchedProfiles.length === 0) {
    matchesList.innerHTML = '<p style="color: var(--steel); text-align: center; margin-top: 20px;">まだマッチがありません</p>';
    return;
  }
  matchedProfiles.forEach(profile => {
    const item = document.createElement('div');
    item.className = 'match-list-item';
    item.innerHTML = `
      <img src="${profile.image}" alt="${profile.name}">
      <div class="match-list-item-info">
        <div class="match-list-item-name">${profile.name}</div>
        <div class="match-list-item-preview">タップしてメッセージを送る</div>
      </div>
    `;
    item.addEventListener('click', () => openChat(profile));
    matchesList.appendChild(item);
  });
}

// ユーザーのアバターとして仮に設定
const myAvatar = 'profile_1.png'; // 女性ユーザー想定のアバター
document.getElementById('my-avatar').src = myAvatar;

let currentProfileIndex = 0;

function createCard(profile, index) {
  const card = document.createElement('div');
  card.className = 'profile-card';
  card.style.zIndex = profiles.length - index;
  
  if (index !== 0) {
    card.style.transform = `scale(${1 - index * 0.05}) translateY(${index * 15}px)`;
    card.style.opacity = 1 - index * 0.2;
  }

  card.innerHTML = `
    <img src="${profile.image}" alt="${profile.name}" class="profile-image">
    <div class="stamp stamp-like">LIKE</div>
    <div class="stamp stamp-nope">NOPE</div>
    <div class="profile-info">
      <div class="profile-name">${profile.name} <span class="profile-age">${profile.age}</span></div>
      <div class="profile-bio"><i class="fa-solid fa-location-dot" style="font-size: 14px; margin-right: 4px;"></i>${profile.distance}</div>
      <div class="profile-bio">${profile.bio}</div>
      <div class="badge-container">
        ${profile.tags.map(tag => `<span class="badge">${tag}</span>`).join('')}
      </div>
    </div>
  `;

  return card;
}

function renderCards() {
  cardStack.innerHTML = '';
  profiles.slice(currentProfileIndex).forEach((profile, i) => {
    const card = createCard(profile, i);
    cardStack.appendChild(card);
    
    // 一番上のカードだけにイベントリスナーを追加
    if (i === 0) {
      addSwipeEvents(card);
    }
  });
  
  if (currentProfileIndex >= profiles.length) {
    cardStack.innerHTML = `
      <div style="text-align: center; color: var(--steel);">
        <h3>That's everyone!</h3>
        <p>Check back later for more profiles.</p>
        <button class="button-pill-tab button-pill-tab-active" style="margin-top: 20px;" onclick="location.reload()">Reload</button>
      </div>
    `;
  }
}

function addSwipeEvents(card) {
  let isDragging = false;
  let startX = 0;
  let currentX = 0;

  card.addEventListener('mousedown', startDrag);
  card.addEventListener('touchstart', startDrag, { passive: true });

  window.addEventListener('mousemove', drag);
  window.addEventListener('touchmove', drag, { passive: true });

  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchend', endDrag);

  function startDrag(e) {
    isDragging = true;
    startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
    card.style.transition = 'none';
  }

  function drag(e) {
    if (!isDragging) return;
    
    currentX = (e.type.includes('mouse') ? e.pageX : e.touches[0].pageX) - startX;
    const rotate = currentX * 0.05;
    
    card.style.transform = `translateX(${currentX}px) rotate(${rotate}deg)`;
    
    // スタンプの表示
    if (currentX > 50) {
      card.classList.add('swiping-right');
      card.classList.remove('swiping-left');
    } else if (currentX < -50) {
      card.classList.add('swiping-left');
      card.classList.remove('swiping-right');
    } else {
      card.classList.remove('swiping-right', 'swiping-left');
    }
  }

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    
    card.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    
    if (currentX > 100) {
      handleSwipe('right', card);
    } else if (currentX < -100) {
      handleSwipe('left', card);
    } else {
      card.style.transform = 'translateX(0) rotate(0deg)';
      card.classList.remove('swiping-right', 'swiping-left');
    }
  }
}

function handleSwipe(direction, card) {
  const windowWidth = window.innerWidth;
  const moveOutWidth = windowWidth;
  
  if (direction === 'right') {
    card.style.transform = `translateX(${moveOutWidth}px) rotate(30deg)`;
    card.classList.add('swiping-right');
    checkMatch(profiles[currentProfileIndex]);
  } else {
    card.style.transform = `translateX(-${moveOutWidth}px) rotate(-30deg)`;
    card.classList.add('swiping-left');
  }
  
  card.style.opacity = 0;
  
  setTimeout(() => {
    currentProfileIndex++;
    renderCards();
  }, 300);
}

// マッチング判定（今回は常にマッチする仕様や、特定の人のみなど設定可能ですが、今回はランダムでマッチ）
function checkMatch(profile) {
  // 最初の人は確実に出す、それ以降は50%
  if (Math.random() > 0.5 || profile.id === 1) { 
    setTimeout(() => {
      if (!matchedProfiles.find(p => p.id === profile.id)) {
        matchedProfiles.push(profile);
      }
      showMatch(profile);
    }, 400);
  }
}

function showMatch(profile) {
  document.getElementById('match-name').innerText = profile.name;
  document.getElementById('their-avatar').src = profile.image;
  matchOverlay.classList.add('active');
}

document.getElementById('btn-keep-swiping').addEventListener('click', () => {
  matchOverlay.classList.remove('active');
});

// --- チャット機能 ---
const chatOverlay = document.getElementById('chat-overlay');
const btnCloseChat = document.getElementById('btn-close-chat');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');
const btnSendMessage = document.getElementById('btn-send-message');
const chatPartnerName = document.getElementById('chat-partner-name');
const chatPartnerAvatar = document.getElementById('chat-partner-avatar');

let currentChatPartner = null;
const chatHistories = {}; // チャット履歴を保持するオブジェクト

// キーワードベースの返信生成ロジック
function generateReply(text, profile) {
  const t = text.toLowerCase();
  
  if (t.includes('はじめまして') || t.includes('こんにちは') || t.includes('こんばん') || t.includes('よろしく')) {
    return `はじめまして、${profile.name}です！マッチできて嬉しいです😊 普段はお休みの日は何されてることが多いですか？`;
  }
  if (t.includes('仕事') || t.includes('職業') || t.includes('働') || t.includes('夜勤')) {
    return '仕事はプロフィールに書いた通りですが、割と充実してます！そちらはどんなお仕事されてるんですか？';
  }
  if (t.includes('休') || t.includes('土日') || t.includes('週末') || t.includes('暇')) {
    return '休日はだいたい出かけてるか、趣味の時間を楽しんでますね！インドアとアウトドアだったらどっち派ですか？';
  }
  if (t.includes('趣味') || t.includes('好き') || t.includes('はまっ') || t.includes('マイブーム')) {
    return `趣味は${profile.tags[0]}や${profile.tags[1]}ですね！最近はそればっかりやってます笑。そちらは最近ハマってることとかありますか？`;
  }
  if (t.includes('どこ') || t.includes('場所') || t.includes('住み') || t.includes('出身')) {
    return 'いまは都内の方に住んでます！ちなみに、普段どの辺りで遊ぶことが多いですか？';
  }
  if (t.includes('カフェ') || t.includes('コーヒー') || t.includes('スイーツ')) {
    return 'カフェいいですよね！甘いものとかもよく食べますか？🍰';
  }
  if (t.includes('映画') || t.includes('ネトフリ') || t.includes('アニメ')) {
    return 'お！最近見た中でおすすめの作品とかありますか？好きなジャンルも知りたいです🍿';
  }
  if (t.includes('ご飯') || t.includes('食事') || t.includes('食べ') || t.includes('飲み')) {
    return '美味しいご飯いいですよね！お酒とかは結構飲まれる方ですか？🍻';
  }
  if (t.includes('会') || t.includes('行')) {
    return 'ぜひぜひ！タイミング合う時に行きましょう！✨ 直近だといつ頃がお時間作りやすいですか？';
  }
  if (t.includes('？') || t.includes('?')) {
    return 'うーん、どうでしょう🤔 なかなか難しいですね笑。逆にそっちの意見も聞いてみたいです！';
  }
  
  // マッチした相手の個性を少し出すランダムな質問つき相槌
  const fallbacks = [
    'なるほど！そういうのいいですね✨ ちなみに、休みの日は外に出るのと家でゆっくりするの、どっちが好きですか？',
    'あ、それめっちゃわかります笑 もし良かったら、今度おすすめ教えてくれませんか？',
    'へえ〜！もっと詳しく聞きたいです！最近一番テンション上がったことって何でした？',
    '確かに！なんか気が合いそうですね😆 好きな食べ物とかも気になります！何が好きですか？',
    'そうなんですね！😳 ちなみに、休日は誰かと遊ぶことが多いですか？それとも一人が多いですか？',
    'めっちゃ良いと思います👍 話変わっちゃうんですけど、犬と猫だったらどっちが好きですか？🐕🐈'
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

function openChat(profile) {
  currentChatPartner = profile;
  chatPartnerName.innerText = profile.name;
  chatPartnerAvatar.src = profile.image;
  chatMessages.innerHTML = ''; // クリア
  chatOverlay.classList.add('active');
  
  // 履歴がなければ初期化
  if (!chatHistories[profile.id]) {
    chatHistories[profile.id] = [
      { text: profile.name + "さんとマッチしました！メッセージを送ってみましょう。", type: 'system' }
    ];
  }
  
  // 履歴の描画
  chatHistories[profile.id].forEach(msg => {
    renderMessageNode(msg.text, msg.type);
  });
}

btnCloseChat.addEventListener('click', () => {
  chatOverlay.classList.remove('active');
});

// マッチ画面のメッセージボタン書き換え
document.getElementById('btn-message').addEventListener('click', () => {
  matchOverlay.classList.remove('active');
  openChat(profiles[currentProfileIndex - 1]); // 現在マッチした相手
});

btnSendMessage.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});

function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  // 自分のメッセージを追加
  addMessage(text, 'mine');
  chatInput.value = '';

  // 相手からの返信を生成（相手のプロフィール情報も渡す）
  const reply = generateReply(text, currentChatPartner);

  // 相手が入力中... のようなディレイを挟む（1〜2秒後）
  const delay = Math.floor(Math.random() * 1000) + 1000;
  setTimeout(() => {
    addMessage(reply, 'theirs');
  }, delay);
}

function addMessage(text, type) {
  if (currentChatPartner) {
    chatHistories[currentChatPartner.id].push({text, type});
  }
  renderMessageNode(text, type);
}

function renderMessageNode(text, type) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-message`;
  if (type === 'mine') {
    msgDiv.classList.add('message-mine');
  } else if (type === 'theirs') {
    msgDiv.classList.add('message-theirs');
  } else {
    // system
    msgDiv.style.alignSelf = 'center';
    msgDiv.style.backgroundColor = 'transparent';
    msgDiv.style.color = 'var(--steel)';
    msgDiv.style.fontSize = '12px';
    msgDiv.style.border = 'none';
    msgDiv.style.maxWidth = '100%';
  }
  msgDiv.innerText = text;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ボタンアクション
btnPass.addEventListener('click', () => {
  const currentCard = cardStack.querySelector('.profile-card');
  if (currentCard) {
    currentCard.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    handleSwipe('left', currentCard);
  }
});

btnLike.addEventListener('click', () => {
  const currentCard = cardStack.querySelector('.profile-card');
  if (currentCard) {
    currentCard.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    handleSwipe('right', currentCard);
  }
});

btnSuper.addEventListener('click', () => {
  const currentCard = cardStack.querySelector('.profile-card');
  if (currentCard) {
    currentCard.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
    currentCard.style.transform = `translateY(-${window.innerHeight}px) rotate(0deg)`;
    currentCard.style.opacity = 0;
    
    // Super like animation
    const star = document.createElement('i');
    star.className = 'fa-solid fa-star';
    star.style.position = 'absolute';
    star.style.color = 'var(--primary-soft)';
    star.style.fontSize = '80px';
    star.style.zIndex = '100';
    star.style.top = '50%';
    star.style.left = '50%';
    star.style.transform = 'translate(-50%, -50%) scale(0)';
    star.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.5s';
    document.body.appendChild(star);
    
    setTimeout(() => {
      star.style.transform = 'translate(-50%, -50%) scale(1.5)';
    }, 10);
    
    setTimeout(() => {
      star.style.opacity = 0;
      setTimeout(() => star.remove(), 500);
      
      checkMatch(profiles[currentProfileIndex]);
      currentProfileIndex++;
      renderCards();
    }, 800);
  }
});

// 初期表示
renderCards();
