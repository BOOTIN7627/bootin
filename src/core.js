'use strict';
/* ===== BOOTIN 試作版 第1弾 : 土台 ===== */
const VERSION='0.1.0';
const RED_EMOJI={'私と家族':'👪','健康':'💊','生活管理':'📅','交友・アドレス':'👥','店・利用施設':'🏪','おたのしみ':'🎈','NEWS・知識':'📰','ビジネス':'💼','設定・機能':'⚙️'};
const BLUE_EMOJI={'自分のこと':'🔒','家族のこと':'👪','大切な控え':'🗝️','家族の名簿':'👪','カード・書類と期限':'📄','緊急時カード':'🪪','乗り物と交通':'🚗','お薬':'💊','病気と予防接種の控え':'📋','食事・買い物のお店':'🍽️','人の一覧と登録':'📇','施設の一覧と登録':'🏢','家電・家具':'🔌','勉強帳・単語帳':'📖','歯・目・耳の点検':'🩺','家計簿':'💴','今いる所の近くを探す':'📍','読み上げ':'🔊','ストレッチ動画':'🧘','アプリBOX':'📦','株ノート':'📈','敬語・文章':'✍️','釣りノート':'🎣','プライベート':'🔒','お店をネットでさがす':'🌐','1日のカード':'🗓️','郵便番号帳':'〒','世界の時計':'🌏','タイマー':'⏲️','虫めがね':'🔍','ストップウォッチ':'⏱️','計算機':'🧮','満月カレンダー':'🌕','潮見表':'🌊','TV':'📺','おトク帳':'🏷️','お知らせ':'📢','お買い物メモ':'🛒','からだと心':'🫀','さらっとメモ（メモの一元管理）':'✏️','すぐ使える知識':'💡','すべての場所の元':'🗺️','簡単ゲーム':'🧩','アプリ外ゲーム':'🎮','まとめて使う':'📨','もしもの時':'🚨','やること':'✅','ゲームコーナー':'🕹️','サイズ帳（本人と家族ごと）':'📏','スポーツ':'⚾','データと見やすさ':'💾','トレーニングメニュー':'🏋️','パスワード金庫':'🔐','ビジネス人物帳':'🪪','プロジェクト帳':'📊','ペット':'🐶','マイレシピ':'📖','ローン状況':'🏦','交通（定期券・ICカード）':'🚃','人と作品':'🎤','人と輪':'🤝','人のカード':'🪪','詳細を見る':'🪪','名刺管理':'📇','終活関連':'🕊️','財布紛失時など':'👛','日々の記録':'🗃️','介護':'🦽','仏事':'🪷','仕事のカレンダー':'🗓️','仕事の道具':'🧰','会議':'🗣️','会議レコーダー':'🎙️','住まいと物':'🛋️','体育館・スポーツ施設':'🏟️','便利豆知識':'🫘','便利道具':'⏲️','共有':'🔗','写真':'📷','出すものと見た目':'🎛️','出張計画':'✈️','分け方':'🗂️','分野':'🗞️','分類は2段':'🗂️','劇場':'🎭','助成と手続き':'📝','商談と取引先':'💼','商談・面談':'🤝','園芸':'🌱','地域コミュニティ':'🏘️','報告と記録':'📋','天気':'🌤️','天気の詳細':'🌡️','天気・防災':'⛅','女性の健康':'🌸','子ども':'🧒','学び':'🎓','学生の子':'🎒','定期点検':'🩺','家の在庫（ストック）':'📦','家族の予定・連絡':'📆','家電':'🔌','幹事帳':'🍻','幹事帳（進行と係）':'📣','引っ越し・リフォーム':'🚚','心の記録':'💭','挑戦表':'🏆','掃除・洗濯':'🧹','探し物':'🔎','推し活の道具':'🎀','教養・知識':'📚','料理':'🍳','施設のカード':'🏛️','旅行計画':'🗺️','宿・キャンプ・車中泊をさがす':'🏕️','日記':'📓','暦と色':'🎨','書類とメール':'✉️','番組':'📺','登録すること':'📝','私の利用サイト':'🌐','美容・おしゃれ':'💄','習い事・巡り':'🎹','翻訳':'🔤','聞く・探す':'🔍','自分のページ':'🪞','自身の通所介護施設':'🏥','自転車の走行記録':'🚲','記録と雛形':'🗃️','記録帳の見本':'📒','試合':'🏟️','贈答':'🎁','趣味の記録':'🖌️','車両管理':'🚗','輪のページ':'⭕','辞書':'📖','近くを探す':'📍','通所の毎日':'🚐','連絡（トーク・メール）':'💬','運動管理':'🏃','運転免許証':'🪪','重ねて表示':'🧅','防災情報':'⛑️','防犯':'🛡️','集まりとお祝い':'🎉','頭と対局':'♟️','顔を覚える':'🧠','食の記録・利用の記録':'🍱','飲み会・会食':'🍶','飲み会・会食の一覧':'🍻','ゴミ出し':'🗑️','ふるさと・ゆかりの地':'🏞️','大切な書類と期限':'📄','カレンダー':'📅','人物帳':'📇','施設帳':'🏢','お店の帳':'🍽️','よく行く店':'⭐','施設の住所録':'🏢','その他の機能':'🧰','ホーム画面の設定':'🔧','マイルームの設定':'🏠','健康管理':'❤️','家計管理':'💴','交流の輪':'⭕','ゲーム':'🎲','旅行':'🧳','NEWS':'📰','ぶーちん劇場':'🐷','趣味':'🎨','推しの帳':'📣','日記・ブログ':'📔','写真管理':'🖼️','マイプロフィール':'🙂','家族のプロフィール':'👪','住まい管理':'🏠','日常管理':'🧺'};

/* 作ってある機能（パワポの枠の名前でつなぐ） */
const TOOL_LIST=[['qr','QRコードを読む'],['light','ライト'],['mushi','虫めがね'],['yomu','読み上げ'],['clock','時計'],['world','世界の時計'],['timer','タイマー'],['sw','ストップウォッチ'],['calc','計算機'],['moon','満月カレンダー'],['tide','潮見表'],['zip','郵便番号帳']];
const IMPL={
  '生活管理/家計管理/ローン状況':'chou/loan',
  '健康/からだと心/女性の健康':'chou/onna','私と家族/家族のプロフィール/家族の予定・連絡':'chou/renrakumo',
  '私と家族/家族のプロフィール/介護':'chou/fkaigo','健康/からだと心/定期点検':'chou/tenken','健康/運動管理/トレーニングメニュー':'chou/menu','健康/運動管理/自転車の走行記録':'chou/bike','健康/運動管理/体育館・スポーツ施設':'chou/gym','交友・アドレス/交流の輪/幹事帳（進行と係）':'chou/shinko','交友・アドレス/人物帳/まとめて使う':'chou/tsukiai','NEWS・知識/教養・知識/学び':'chou/manabi','ビジネス/プロジェクト帳/プロジェクト帳':'chou/proj','ビジネス/商談と取引先/商談・面談':'chou/shodan','ビジネス/出張計画/出張計画':'chou/keihi','ビジネス/仕事の道具/記録と雛形':'chou/kiroku','ビジネス/仕事の道具/報告と記録':'chou/hokoku',
  '私と家族/家族のプロフィール/サイズ帳（本人と家族ごと）':'chou/size','私と家族/家族のプロフィール/ペット':'chou/pet','私と家族/家族のプロフィール/美容・おしゃれ':'chou/biyou','私と家族/プライベート/もしものとき':'chou/sonae','生活管理/住まい管理/車両管理':'chou/kuruma','生活管理/住まい管理/探し物':'chou/sagashi','生活管理/住まい管理/仏事':'chou/butsuji','生活管理/住まい管理/防犯':'chou/bouhan','おたのしみ/趣味/園芸':'chou/engei','おたのしみ/趣味/習い事・巡り':'chou/narai','ビジネス/商談と取引先/贈答':'chou/zoutou',
  'ビジネス/ビジネス人物帳/顔を覚える':'kao',
  'NEWS・知識/教養・知識/すぐ使える知識':'sekai','NEWS・知識/教養・知識/便利豆知識':'benri',
  '生活管理/家計管理/おトク帳':'toku','私と家族/家族のプロフィール/家族のプロフィール':'family',
  '健康/からだと心/心の記録':'kibun','健康/からだと心/挑戦表':'chosen','健康/運動管理/運動管理':'undo','おたのしみ/日記・ブログ/日記':'nikki','店・利用施設/食の記録・利用の記録':'shoku','店・利用施設/食の記録・利用の記録/食の記録・利用の記録':'shoku',
  '健康/自身の通所介護施設/自身の通所介護施設':'kaigo','健康/自身の通所介護施設/通所の毎日':'tsusho','健康/自身の通所介護施設/助成と手続き':'josei',
  '生活管理/住まい管理/交通（定期券・ICカード）':'teiki','生活管理/住まい管理/運転免許証':'menkyo','生活管理/住まい管理/引っ越し・リフォーム':'renraku',
  '生活管理/住まい管理/家電':'kaden','生活管理/住まい管理/住まいと物':'kaden',
  '交友・アドレス/交流の輪/幹事帳':'kanji','交友・アドレス/交流の輪/飲み会・会食の一覧':'kanji','ビジネス/仕事の道具/飲み会・会食':'kanji',
  'ビジネス/カレンダー':'cal','ビジネス/カレンダー/仕事のカレンダー':'cal','ビジネス/ビジネス人物帳':'people','ビジネス/ビジネス人物帳/人と輪':'people','ビジネス/仕事の道具/やること':'todo',
  '店・利用施設/近くを探す':'navi','店・利用施設/近くを探す/近くを探す':'navi',
  '私と家族/プライベート/パスワード金庫':'vault',
  '生活管理/カレンダー':'cal','生活管理/カレンダー/カレンダー':'cal','生活管理/カレンダー/暦と色':'cal',
  '交友・アドレス/人物帳':'people','交友・アドレス/人物帳/登録すること':'people','交友・アドレス/人物帳/分け方':'people','交友・アドレス/人物帳/人のカード':'people',
  '店・利用施設/施設帳/よく行く店':'often','店・利用施設/お店をネットでさがす':'find','店・利用施設/お店をネットでさがす/お店をネットでさがす':'find','店・利用施設/施設帳':'places','店・利用施設/施設帳/すべての場所の元':'places','店・利用施設/施設帳/分類は2段':'places','店・利用施設/施設帳/施設のカード':'places',
  '店・利用施設/お店の帳':'shops','店・利用施設/お店の帳/お店の帳':'shops',
  '店・利用施設/施設の住所録':'places','店・利用施設/施設の住所録/施設の住所録':'places',
  '設定・機能/その他の機能/さらっとメモ（メモの一元管理）':'memo','設定・機能/その他の機能/便利道具':'osusume','設定・機能/その他の機能/聞く・探す':'search',
  '健康/運動管理/ストレッチ動画':'stretch','おたのしみ/趣味/アプリBOX':'sites','おたのしみ/趣味/記録帳の見本':'shumi','生活管理/家計管理/株ノート':'kabu','私と家族/プライベート/大切な書類と期限':'kigen','生活管理/日常管理/お買い物メモ':'kaimono','生活管理/日常管理/料理':'ryori','生活管理/日常管理/掃除・洗濯':'souji','生活管理/日常管理/マイレシピ':'myrecipe','生活管理/日常管理/家の在庫（ストック）':'zaiko','ビジネス/仕事の道具/敬語・文章':'keigo','おたのしみ/趣味/釣りノート':'turi','健康/健康管理':'health','健康/健康管理/健康管理':'health',
  '設定・機能/ホーム画面の設定':'settings','設定・機能/ホーム画面の設定/出すものと見た目':'settings',
  '設定・機能/マイルームの設定/データと見やすさ':'data',
  'NEWS・知識/NEWS/天気の詳細':'weather','NEWS・知識/NEWS/分野':'news','生活管理/天気・防災/天気':'weather','生活管理/天気・防災/防災情報':'bosai',
  'おたのしみ/ぶーちん劇場/劇場':'gekijo','おたのしみ/ぶーちん劇場/ぶーちんカード':'bcard','設定・機能/写真管理/写真管理':'photos','設定・機能/写真管理/写真':'photos',
  '私と家族/プライベート/マイプロフィール':'profile','私と家族/プライベート/ふるさと・ゆかりの地':'chou/furusato','生活管理/日常管理/地域コミュニティ':'chiiki','生活管理/家計管理/家計管理':'kakei','私と家族/家族のプロフィール/子ども':'kids','おたのしみ/推しの帳/推し活の道具':'oshi','おたのしみ/推しの帳/スポーツ':'oshi','おたのしみ/推しの帳/人と作品':'oshi','おたのしみ/旅行/旅行計画':'trips','おたのしみ/旅行/宿・キャンプ・車中泊をさがす':'stay','おたのしみ/ゲーム/簡単ゲーム':'hajime','おたのしみ/ゲーム/アプリ外ゲーム':'games','おたのしみ/ゲーム/ゲームコーナー':'gamec','おたのしみ/TV/番組':'bangumi','おたのしみ/TV/試合':'shiai','おたのしみ/趣味/趣味の記録':'shumi','NEWS・知識/翻訳/翻訳':'honyaku','おたのしみ/ゲーム/頭と対局':'hajime','NEWS・知識/辞書/辞書':'dict','生活管理/日常管理/ゴミ出し':'gomi','私と家族/プライベート/もしもの時':'moshi'
};
/* 外せない土台 */
const LOCKED=new Set(['設定・機能','設定・機能/ホーム画面の設定','設定・機能/ホーム画面の設定/出すものと見た目','設定・機能/マイルームの設定','設定・機能/マイルームの設定/データと見やすさ','設定・機能/その他の機能','設定・機能/その他の機能/聞く・探す','設定・機能/その他の機能/さらっとメモ（メモの一元管理）','おたのしみ','おたのしみ/ぶーちん劇場','おたのしみ/ぶーちん劇場/劇場']);

/* 運営からのお知らせ（ぶーちんからのお便り）。新しいものを先頭に足す。
   n:1＝「お知らせ」の柱、付けなければ「更新情報」の柱（12/29 本人）。
   12/25 ご要望に応えた知らせは {d,t,b,req:1,go:'開く画面（例 memo）',gol:'ボタンの文字'} → ホームに1回だけ「🙌 ご要望にお応えしました」の帯、お便りに機能へのボタン */
const OTAYORI=[
  {d:'2027-01-02',t:'🎬 使い方説明の動画ができました！',go:'shibai',gol:'動画を見る（約5分）',b:'ぶーちんとエンちんが、実際の画面を指さしながら声で紹介します。\n前から使っている方も、下のボタンからどうぞ。'},
  {d:'2027-01-02',t:'📦 メニューの場所と、新しい機能のお知らせ',go:'search',gol:'聞く・探すを開く',b:'「私と家族」は、自分のこと・家族のこと・大切な控えの3つになりました。\n新しく、ゲーム、趣味の記録帳、録音と書類、自転車の記録、想いの宝箱、宛名印刷、住所録と連絡帳の取り込み、使い方説明の動画、営業台帳、誕生日のお祝いの下書き、お店の定休日の知らせなどが増えました。\n\n【移った所】\n・パスワード金庫、緊急時カード、書類と期限 → 大切な控え\n・車と免許、定期券 → 生活管理の「乗り物と交通」\n・仏事 → 家族のこと　・美容 → 自分のこと\n・お店の帳 → 「食事・買い物のお店」\n見つからない時は、「聞く・探す」で言葉を入れてください。'},
  {d:'2026-12-29',t:'📢 新しい機能を増やしている途中です',n:1,go:'iken',gol:'ご意見・ご要望を送る',b:'現在BOOTINは、予定していた機能をどんどん増やして公開していく「第2段階」に入りました。\n今は、動作や使い勝手の細かな確認より先に、まず機能を増やすことを進めています。\nそのため、公開されている機能でも「これは使いづらい」と感じる所があるかもしれません。\n\nお手数ですが、ご不便な点がありましたら、遠慮なくご意見・ご要望をお寄せください（お便りの「📮 ご意見・ご要望を送る」から送れます）。\n管理者も実際に触りながら、改善を進めていきます。\n\n本公開まではこのような状態が続きますが、何卒ご容赦ください。'},
  {d:'2026-12-29',t:'💼 仕事と健康の帳面が増えました',go:'chou/kiroku',gol:'記録と雛形を開く',b:'・仕事：商談、日報、議事録、出張報告、経費、名刺交換、プロジェクト\n・健康：定期点検、トレーニング、自転車、体育館\n・くらし：家族の介護、お見舞いと割り勘、会の進行と係、単語帳'},
  {d:'2026-12-29',t:'📚 帳面がたくさん増えました',go:'chou/sonae',gol:'もしもの備えを開く',b:'・服と靴のサイズ、ペット、美容、車、探し物、仏事、防犯\n・もしもノート、防災グッズ、病気と予防接種の控え\n・園芸、習い事、贈り物の記録\n場所：メニューのそれぞれの項目から開けます'},
  {d:'2026-12-29',t:'✉️ 人物帳から「まとめてメール」ができます',go:'ikkatsu',gol:'開く',b:'・チェックした人へ、BCCでまとめてメールを作れます（相手どうしにアドレスは見えません）。\n場所：人物帳の下の「✉️ まとめてメール」'},
  {d:'2026-12-29',t:'🧠「顔を覚える」ができました',go:'kao',gol:'開く',b:'・集合写真の顔を指で丸く囲んで名前を付けると、人物帳に顔が入ります。\n・会った日と場所を残せます。顔と名前のクイズもあります。\n場所：メニュー →「ビジネス」→「ビジネス人物帳」→「顔を覚える」'},
  {d:'2026-12-29',t:'🌏「世界の国の一覧」と「雑学の毎日1問」ができました',go:'sekai',gol:'開く',b:'・首都、人口、通貨、時差、日本からの距離が見られます。\n・雑学が1日1問出ます。\n場所：メニュー →「NEWS・知識」→「教養・知識」'},
  {d:'2026-12-29',t:'🏷️「おトク帳」と「家族情報」ができました',go:'toku',gol:'おトク帳を開く',b:'・割引券、ポイントカード、シルバー割引をまとめられます。お店の画面にも出ます。\n・家族の生年月日や血液型をまとめられます。\n場所：メニュー →「生活管理」→「家計管理」、「私と家族」→「家族のプロフィール」'},
  {d:'2026-12-29',t:'📓 日記・食の記録・気分・睡眠の画面ができました',go:'nikki',gol:'日記を開く',b:'・日記と食の記録（写真1枚・星）\n・今日の気分を1回押すだけ\n・体重の目標、禁煙などの続いた日数\n・寝た・起きた時刻と運動の記録\n場所：メニュー →「健康」「おたのしみ」「店・利用施設」'},
  {d:'2026-12-29',t:'🏥 通所の施設の画面ができました',go:'tsusho',gol:'通所の毎日を開く',b:'・利用日と送迎の時間（カレンダーに入ります）\n・入浴の記録、持ち物チェック、施設からの連絡\n・助成の券の残り、認定の更新日、利用料（家計簿に入ります）\n場所：メニュー →「健康」→「自身の通所介護施設」'},
  {d:'2026-12-29',t:'💬 予定を家族に送れます／📲 閉じていても大事な予定をお知らせ',go:'cal',gol:'カレンダーを開く',b:'・予定の画面の「💬 この予定を家族に送る（LINEなど）」で、日時・場所を送れます。相手もBOOTINを使っていれば、届いたリンクを押して「入れる」を1回押すだけで、相手のカレンダーに入ります。\n・「📲 アプリを閉じていても知らせる」で、⭐大事な予定と🔔の予定、選んだ期限・冷蔵庫・掃除の知らせを、アプリを閉じていても知らせます。開く場所は、カレンダーの下、予定の画面の下、設定の「予定とカレンダー」の3か所です（Androidでアイコンから開いている場合だけ。時刻ぴったりではなく、1日に1〜2回まとめてのお知らせです）。'},
  {d:'2026-12-29',t:'🚃 定期券・免許証・引っ越しの画面ができました',go:'renraku',gol:'引っ越し・リフォームを開く',b:'・定期券・ICカードの控え（期限をお知らせ）\n・運転免許証の期限と更新講習、事故・違反の控え\n・業者とライフラインの連絡先、引っ越しの手続き、リフォームの記録\n場所：メニュー →「生活管理」→「住まい管理」'},
  {d:'2026-12-29',t:'🔌「家電・家具の帳」ができました',go:'kaden',gol:'家電・家具の帳を開く',b:'・型番、サイズ、買った日と店、保証書の写真、修理の記録、フィルターの型番をまとめておけます。\n・保証の期限は「期限の一覧」にも出ます。\n場所：メニュー →「生活管理」→「住まい管理」→「家電」'},
  {d:'2026-12-29',t:'🍻「飲み会・会食の一覧」と「幹事帳」ができました。交友・アドレスの「交流の輪」から開けます。割り勘の計算、集金の確認、案内文づくりができます。',go:'kanji',gol:'幹事帳を開く'},
  {d:'2026-12-29',t:'🧹「大掃除のリスト」と「掃除の記録」ができました',go:'souji',gol:'掃除を開く',b:'・大掃除の場所を押して足し、終わったら押すと線が引かれます。\n・ふだんの掃除は「今日やった」で記録。次の目安の日に「1日のカード」の下の方に出ます。\n場所：メニュー →「生活管理」→「日常管理」→「掃除・洗濯」'},
  {d:'2026-12-29',t:'🍳「冷蔵庫と開封日メモ」「マイレシピ」ができました',go:'ryori',gol:'料理を開く',b:'・開けた日や賞味期限を残せます。期限が近いと「1日のカード」の下の方に出ます。\n・自分のレシピを、工程ごとの写真つきで書き留められます。\n場所：メニュー →「生活管理」→「日常管理」→「料理」「マイレシピ」'},
  {d:'2026-12-29',t:'✅ 予定とやることが便利になりました',b:'・予定の画面の「📋 この予定を写して、別の日に入れる」で、同じ予定をすぐ別の日に入れられます。\n・やることに「くり返し」（毎日・毎週・毎月）を付けられます。「できた」を押すと、次の分が自動で入ります。\n・やることの「✏️ 直す」で「小分け」を書くと、細かい手順を1つずつ✓できます。\n・「1日のカード」の「🕘 時間の流れで見る」で、その日の予定を時刻の目盛りに並べて見られます。重なっている予定は横に並びます。'},
  {d:'2026-12-29',t:'🛒「お買い物メモ」と「家の在庫」ができました',go:'kaimono',gol:'お買い物メモを開く',b:'・買う物を書いて、買ったら押すと線が引かれます。家族にLINEなどで送れます。\n・よく行くスーパーのチラシと地図をすぐ開けます。\n・在庫は「残り少ない」を押すとお買い物メモに入ります。\n場所：メニュー →「生活管理」→「日常管理」'},
  {d:'2026-12-29',t:'📇「期限の一覧」ができました',go:'kigen',gol:'期限の一覧を開く',b:'免許証・保険証・パスポート・車検・定期券などの期限をまとめて見られます。\n・期限が近づくと「1日のカード」の下の方に出ます（何日前からかは選べます）。押して「完了」で消せます。\n・書類の写真も付けられます。番号は書かないでください。\n場所：メニュー →「私と家族」→「プライベート」→「大切な書類と期限」'},
  {d:'2026-12-28',t:'🔄 Googleカレンダーと予定を受け渡せるようになりました',go:'gsync',gol:'受け渡しの画面を開く',b:'カレンダーの下の「🔄 Googleカレンダーと受け渡し」から使えます。\n・Googleカレンダーの予定を、ファイルでまとめてBOOTINに入れられます。\n・BOOTINの予定を、ファイルにしてGoogleカレンダーにまとめて入れられます。\n・Googleとは直接つながないので、登録は要りません。やり方は画面に順番に書いてあります。'},
  {d:'2026-12-28',t:'🕘「前に使った」ボタンを付けました',b:'使っている方のご意見で付けました。ホームの天気の右にある「🕘 前に使った」を押すと、最近使った機能が新しい順に6つ出て、押すとすぐ開けます。前に使った機能を、メニューから探し直さなくてすみます。'},
  {d:'2026-12-28',t:'📅 カレンダーが見やすく・何日分もまとめて入れられるようになりました',go:'cal',gol:'カレンダーを開く',b:'使っている方のご意見で直しました。\n・予定の入っている日は、カレンダーのマスの色が少し濃くなります。ホームの小さいカレンダーも、予定のある日に印が付きます。\n・「＋ 予定を入れる」の「📆 何日分もまとめて入れる」で、出張のように続けて何日も入れたり、ほかの日を押して選んで、同じ予定を一度に入れたりできます。\n・同じ画面のいちばん上の「✍️ 一言で入れる」に「明日10時 歯医者」と書くと、日にちと時刻を読み取ります。'},
  {d:'2026-12-28',t:'🐟 魚の名前を調べられるようになりました',go:'turi',gol:'釣りノートを開く',b:'釣りノートに2つ足しました。\n・📷 写真で魚の名前を聞く：ジェミニやGoogleレンズに写真を見せる手順です。\n・🐟 魚の図鑑：形と色で選んで調べます。\n答えや絵だけで「食べられる」と決めないで、分からない魚は食べないでください。'},
  {d:'2026-12-28',t:'🆕 釣りノート・敬語の手伝い・フロア図を付けました',go:'turi',gol:'釣りノートを開く',b:'釣りノートはメニュー →「おたのしみ」→「趣味」、ほかは「設定・機能」→「おすすめ機能」から開けます。\n・🎣 釣りノート：釣れた魚の写真と場所、船宿、料理の仕方、ポイント、仕掛けを残せます。\n・✍️ 敬語・文章：書いた文をGeminiに直してもらう手伝いと、敬語の文例。\n・🏬 ショッピング施設のフロア図：店の名前を入れて開きます。\n・🔎 近くを探すに「充電」「ホテル」「漫画喫茶」「フリーWi-Fi」が増えました。'},
  {d:'2026-12-28',t:'🎬 ブラックモードに4枚目の動画が追加されました。',b:'各モードの動画を見るには、ホーム画面左上のBOOTINをクリックしてね。'},
  {d:'2026-12-26',t:'🆕 株ノートを付けました',go:'kabu',gol:'株ノートを開く',b:'株をお持ちの方のための「📈 株ノート」を付けました。「≡ メニュー」→「生活管理」→「家計管理」→「株ノート」。\n・持っている株（名前・証券コード・株数・買った値段）を書いておくと、今の値段を入れるだけで損か得かが分かります。\n・「📈 株価を見る」でYahoo!ファイナンス、「🏢 会社のIRページ」で会社の投資家向けページが開きます。\n・大事な情報なので、最初に暗証番号を決めて鍵を掛けます。ほかの画面に移ると自動で鍵が掛かります。暗証番号を忘れると開けないので、紙に書いて別の所にしまってください。\n・株価は自動では出ません。おすすめの銘柄や売り買いの助言もしません。'},
  {d:'2026-12-26',t:'✅ ホームの外のアプリの名前を見やすくしました',go:'sites',gol:'アプリBOXを開く',b:'ホームの小さな丸い一列で、名前が「Face…」のように途中で切れていたのを直しました。\n・Facebookは「FB」、Instagramは「インスタ」、WeChatは「ウィー チャット」と短く出ます。\n・名前は2行まで出るようにしました。\nLINE・Facebook・WeChat・インスタなどは、アプリBOXの☆を押して★にすると、5つまでホームに並びます。'},
  {d:'2026-12-26',t:'✅ 小さな変更のお知らせ',b:'・ホームの「ビジネスモード」のボタンを、「デザインモード」と同じ大きさにしました。場所は同じです。\n・LINEで届いたリンクから入るとき、「始める」を押すだけで使えるようにしました。すでに使っている方は、何も変わりません。'},
  {d:'2026-12-26',t:'🆕 新しい機能が増えました',go:'sites',gol:'アプリBOXを開く',b:'皆さんからのご意見をもとに、新しい機能を付けました。\n・🔊 読み上げ：メモや文を、スマホが声で読んでくれます。「おすすめ」→「暮らしの道具」→「読み上げ」。メモは、開いたメモの「🔊」を押します。\n・🏷️ メモの種類を自分で作る：メモを書く画面で種類の欄を押し、いちばん下の「＋ 自分で作る」から作れます。\n・🧘 ストレッチ動画：「メニュー」→「健康」→「運動管理」→「ストレッチ動画」。\n・📦 アプリBOX：LINE・インスタ・YouTube・NHKなど、よく使う外のアプリやサイトを30個までしまえます。★を付けた5つは、カレンダーの下の小さな丸い列に並びます。列のいちばん右の「📦 さらに見る」で開きます。\n使いにくい所やほしい機能があれば、ぶーちんに教えてください。'},
  {d:'2026-12-25',t:'🧘 ご要望の「ストレッチ動画」を付けました',req:1,go:'stretch',gol:'ストレッチ動画を開く',b:'「テレビを見ながらできるストレッチ動画がほしい」というご要望をいただき、さっそく付けました。\n肩こり・首、ヒップ・美容、座って足腰、テレビを見ながらの4種類、全部で12本です。\n「≡ メニュー」→「健康」→「運動管理」→「ストレッチ動画」から見られます。\nほかにも「こんな機能がほしい」という声を、ぜひお寄せください。'},
  {d:'2026-12-24',t:'📢 体験版のお知らせ（はじめにお読みください）',n:1,b:'メリークリスマス！ BOOTINを入れていただき、ありがとうございます。\n現在、皆さんに便利に使っていただけるアプリを開発中です。僕の家族や身近な友人の一部の皆様に、ささやかなクリスマスプレゼントとして、4月1日の公開に向けた試作体験版（3月15日まで）をお届けすることにしました。\nカレンダー、お店探し、健康や家計の記録、ゲームなど、生活に便利な機能を詰め込んだ「ライフサポート万能アプリ」です。僕が自分で作ったもので、お金は一切かかりません。今回は、こちらからお名前を名簿に入れた方だけが使える「ご招待」の形にしています。\nお正月のお暇なときに触ってみて、ご意見を聞かせてもらえるとうれしいです。\n下の項目を押すと、くわしい説明が開きます。まずは「おことわり」と「データを消さないために」だけ読んでください。',x:[
 ['📢 おことわり（4つ）','<p>① 今はまだ開発の途中の試作体験版です（3月15日まで。4月1日に公開します）。そのため、足りない所や、うまく動かない所がありますし、ボタン配置や操作性、機能面の追加・修正など、変化していく部分もありますのでご了承願います。ただ、アプリの更新で、登録いただいた内容が消えることはありません（スマホの買い替え時などに消える可能性はありますから、「バックアップボタン」からバックアップはこまめに願います）。</p><p>② たくさんの機能の中から、ご自分が使いたいものだけを自由に選んで使うアプリです。全部使う必要はありません。</p><p>③ 今回は、身近な方にだけ、体験版として先にお送りしています（3月15日まで）。使い勝手や『こんな機能がほしい』というご意見をいただければうれしいです。</p><p>④ BOOTINは、4月1日の公開を前に作った試作体験版で、身近な皆さんにだけお配りしています。この体験版は3月15日までの限定運用です。</p><p>本日、体験版のご案内が届いた皆さん（あとから「体験希望」の返信で加わった方も同じです）は、4月以降も続けてご利用いただける権利をお持ちです。3月に改めてアプリ内でご案内しますが、4月以降も使う場合は本登録が必要です（何もしなければ、3月15日で自然に終わります）。</p><p>体験版であっても、ご利用・ご登録いただいた内容は、すべて4月の公開後にも引き継がれますので、遠慮なく使ってください（同じスマホ・同じブラウザで続けて使う場合）。</p><p>BOOTINは非売品で、無料でお使いいただけるのは原則100人までです（100人を超えると、機能の使用料やサーバー料が必要になるためです）。「ほかの便利なアプリを使っているから」「あまり使わないかな」という方は、僕への遠慮は一切いりません。本登録をせずに、必要としている方へ枠をおゆずりください。</p><p>上限100人のため、積極的に広めることはお控えください。体験版の期間中は、ご家族・お友達の紹介登録はお受けしていません（体験版にあとから加わるのは、予告カードに「体験希望」と返信いただいた若干名の方だけです）。ご家族・お友達の紹介登録は、4月1日の公開からになります（100人の枠に空きがある範囲で）。</p>'],
 ['✨ BOOTINでできること（見どころ6つ）','<p>🗓️ <b>1日のカード</b>：今日の予定・天気・ゴミの日・お薬が1枚で分かります。</p><p>🔎 <b>お店・施設をさがす</b>：「ランチ」「歯医者」など押すだけ。気に入ったお店は自分の施設帳へ。</p><p>🧳 <b>旅行計画</b>：行きたい場所を入れると時間の目安を組み立てて、旅のしおりに。車中泊さがしも。</p><p>❤️ <b>健康・お薬・家計簿</b>：体重や血圧、お薬手帳、毎日のお金の記録をスマホひとつで。</p><p>📰 <b>ニュースと天気</b>：ホームのボタンからニュースのサイトへすぐ。天気・防災の情報も。</p><p>🎨 <b>見た目を選べる</b>：シアター・和風・クールなど好みのデザインに着せかえ。ぶーちんの劇場やゲームも。</p>'],
 ['📖 使い方を知るには','<p>ホームの「≡ メニュー」から、9つのカテゴリー（私と家族・健康・生活管理など）に入れます。</p><p>くわしい説明書は「設定・機能」→「📖 使い方・お問い合わせ」→「📖 使い方・機能の説明」にあります。</p><p>よく使う道具は、ホームの「⭐ おすすめ」にまとめてあります。</p>'],
 ['⚠️ データを消さないために','<p>入れた内容は、ご自分のスマホの中だけに残ります（最初に入れるお名前と紹介者のほかは、管理者にも見えません）。</p><p>そのため、<b>スマホを買いかえる前や、ときどき「💾 バックアップ」を押して保存</b>してください。</p><p>BOOTINには、データを守る「💾 バックアップ」があります。写真も含めて1つのファイルにまとめ、Googleドライブ（iPhoneはiCloud Drive）に保存できます。週に1回ホームでお知らせするので、忘れずに続けられます。さらにスマホの中にも毎日の控えが7日分残り、まちがえて消したときは「この時に戻す」で戻せます。</p><p>ただし、スマホをなくしたり、こわれたりしたときは、最後にバックアップした後の分は戻せません。</p><p>ブラウザの「閲覧データを削除」をすると消えることがあります。</p>'],
 ['🔒 安心して使うために','<p>無料です。ログインもいりません。</p><p>銀行の暗証番号やカード番号などは入れないでください。</p><p>金庫機能もありますが、ID・パスワードのあるものは当面は使用をお控えください。</p><p>私1人で作っているため、機能の新規開発が止まることがあるかもしれませんが、半永続的に現在の機能はそのままお使いいただけます。私が元気な間は、ご質問やお困りごとへのサポートも続けて参ります。長く続けて運用できる仕組みも、これから考えて参ります。</p>'],
 ['👥 100人限定のお願い','<p>BOOTINは、4月1日の公開を前に作った試作体験版で、身近な皆さんにだけお配りしています。この体験版は3月15日までの限定運用です。</p><p>本日、体験版のご案内が届いた皆さん（あとから「体験希望」の返信で加わった方も同じです）は、4月以降も続けてご利用いただける権利をお持ちです。3月に改めてアプリ内でご案内しますが、4月以降も使う場合は本登録が必要です（何もしなければ、3月15日で自然に終わります）。</p><p>体験版であっても、ご利用・ご登録いただいた内容は、すべて4月の公開後にも引き継がれますので、遠慮なく使ってください（同じスマホ・同じブラウザで続けて使う場合）。</p><p>BOOTINは非売品で、無料でお使いいただけるのは原則100人までです（100人を超えると、機能の使用料やサーバー料が必要になるためです）。「ほかの便利なアプリを使っているから」「あまり使わないかな」という方は、僕への遠慮は一切いりません。本登録をせずに、必要としている方へ枠をおゆずりください。</p><p>上限100人のため、積極的に広めることはお控えください。体験版の期間中は、ご家族・お友達の紹介登録はお受けしていません（体験版にあとから加わるのは、予告カードに「体験希望」と返信いただいた若干名の方だけです）。ご家族・お友達の紹介登録は、4月1日の公開からになります（100人の枠に空きがある範囲で）。</p><p>ある程度使ってみて、あまり使わないなと思った方は、「⚙️ 設定・機能」→「使い方・お問い合わせ」の「🚪 退会（枠をゆずる）」から、遠慮なく退会してくださいね。</p>'],
 ['📮 ご意見をお待ちしています','<p>使いにくい所や「こんな機能がほしい」という声を、いちばん下の「📮 ご意見・ご要望を送る」から気軽にお送りください。LINEへの返信でもかまいません。お正月のお暇なときに、ぜひ触ってみてください。</p>']]},
  {d:'2026-12-03',t:'BOOTINへようこそ！',n:1,b:'ぶーちんだよ！BOOTINへの登録ありがとう。予定・帳面・お薬・天気・メモなど、毎日のくらしを支える万能アプリだよ。\n・青い枠の「使える」機能はすぐ使えるよ（「準備中」は順次公開予定！）。\n・データはこのスマホの中だけに保存されるから安全。ときどき「設定・機能 → データ」でバックアップ（書き出し）しておくとさらに安心だよ。\n「使いにくい」「こんなのほしい」があれば、「ご意見・ご要望」から気軽に教えてね！'}
];
/* 日付が先のお知らせは、その日まで出さない（土曜の週1回のまとめを前もって入れておける） */
{ const n=new Date(), t=new Date(n-n.getTimezoneOffset()*6e4).toISOString().slice(0,10); for(let i=OTAYORI.length-1;i>=0;i--) if(OTAYORI[i].d>t) OTAYORI.splice(i,1); }

/* ---- 枠の木 ---- */
const NODES={}; const ROOTS=[];
(function build(){
  for(const r of TREE){
    const rid=r.name; NODES[rid]={id:rid,name:r.name,lv:'r',kids:[],parent:null};
    ROOTS.push(rid);
    for(const b of r.blue){
      const bid=rid+'/'+b.name; NODES[bid]={id:bid,name:b.name,lv:'b',kids:[],parent:rid};
      NODES[rid].kids.push(bid);
      for(const y of b.yel){
        let yid=bid+'/'+y.name; if(NODES[yid]) yid+='（2）';
        NODES[yid]={id:yid,name:y.name,lv:'y',kids:[],parent:bid,items:y.items};
        NODES[bid].kids.push(yid);
      }
    }
  }
  /* 1日のカードは、カレンダーと並ぶ青枠（12/1 本人「単体の青枠であるべき」） */
  const lr='生活管理', did=lr+'/1日のカード';
  if(NODES[lr]&&!NODES[did]){ NODES[did]={id:did,name:'1日のカード',lv:'b',kids:[],parent:lr}; const ks=NODES[lr].kids; const ci=ks.indexOf(lr+'/カレンダー'); ks.splice(ci<0?ks.length:ci+1,0,did); IMPL[did]='day';
    const dy=did+'/1日のカード'; NODES[dy]={id:dy,name:'1日のカード',lv:'y',kids:[],parent:did,items:[['その日の予定・天気・暦・お薬・メモを1枚で見る','AA','★★']]}; NODES[did].kids.push(dy); IMPL[dy]='day'; }
  /* 便利道具の中の道具も、1つずつホームのボタンやマイボタンに置けるように（11/30） */
  const tb='設定・機能/その他の機能';
  /* 12/31 ボイスレコーダーと書類のフォルダー */
  { const id=tb+'/ボイスレコーダー'; if(NODES[tb]&&!NODES[id]){ NODES[id]={id,name:'ボイスレコーダー',lv:'y',kids:[],parent:tb,items:[]}; NODES[tb].kids.push(id); IMPL[id]='voice'; }
    if(NODES['ビジネス/出張計画/書類とメール']) IMPL['ビジネス/出張計画/書類とメール']='docs';
    for(const [n,r] of [['設定・機能/その他の機能/その他の機能','sonota'],['設定・機能/マイルームの設定/自分のページ','mypage']]) if(NODES[n]) IMPL[n]=r; }
  /* 12/8 本人：青枠の柱の名前は「店・施設を探す」（外食だけでなく病院・役所なども） */
  for(const id of ['店・利用施設/お店をネットでさがす','店・利用施設/お店をネットでさがす/お店をネットでさがす']) if(NODES[id]) NODES[id].name='店・施設を探す';
  /* 12/30 本人：「人のカード」「施設のカード」は「詳細を見る」（中のidはそのまま、名前だけ差しかえ） */
  for(const id of ['交友・アドレス/人物帳/人のカード','店・利用施設/施設帳/施設のカード']) if(NODES[id]) NODES[id].name='詳細を見る';
  /* 12/30 本人：自分のこと（プライベート）に「学び」の枠 */
  { const pv='私と家族/プライベート', id=pv+'/学び'; if(NODES[pv]&&!NODES[id]){ NODES[id]={id,name:'学び',lv:'y',kids:[],parent:pv,items:[]}; NODES[pv].kids.push(id); IMPL[id]='chou/manabu'; } }
  /* 12/30 本人：ビジネスの中に「名刺管理」（持ち主は人物帳の人と同じ記録） */
  { const bz='ビジネス', id=bz+'/名刺管理'; if(NODES[bz]&&!NODES[id]){ NODES[id]={id,name:'名刺管理',lv:'y',kids:[],parent:bz,items:[]}; NODES[bz].kids.push(id); IMPL[id]='meishi'; } }
  /* 12/30 本人「まとめてみて」：ビジネスと幹事帳の整理。idはそのまま（前に置いたボタンも使える） */
  { const hide=id=>{ const n=NODES[id], p=n&&NODES[n.parent]; if(p) p.kids=p.kids.filter(k=>k!==id); };
    const mt='ビジネス/会議レコーダー/会議'; if(NODES[mt]) IMPL[mt]='chou/kaigi';
    const doc='ビジネス/出張計画/書類とメール', tl=NODES['ビジネス/仕事の道具']; if(NODES[doc]&&tl&&!tl.kids.includes(doc)){ hide(doc); NODES[doc].parent='ビジネス/仕事の道具'; tl.kids.push(doc); }
    const dk=NODES['ビジネス/仕事の道具/記録と雛形']; if(dk){ dk.name='日々の記録'; dk.sub='勤怠、日報・週報、資格の期限、会社の行事'; }
    hide('ビジネス/仕事の道具/報告と記録'); hide('交友・アドレス/交流の輪/幹事帳（進行と係）'); }
  /* 12/30 本人：死んだ後の話（終活関連）と、紛失した時の連絡（財布紛失時など）を分ける */
  { const pv='私と家族/プライベート', old=NODES[pv+'/もしものとき']; if(old) old.name='終活関連';
    const id=pv+'/財布紛失時など'; if(NODES[pv]&&!NODES[id]){ NODES[id]={id,name:'財布紛失時など',lv:'y',kids:[],parent:pv,items:[]}; NODES[pv].kids.push(id); IMPL[id]='wallet'; } }
  /* 12/30 本人「全部この案で」：分類と連動の整理。idは変えない（ホームに置いたボタンが残る）。前の名前は alias で探せる */
  { const N=id=>NODES[id];
    const rename=(id,name)=>{ const n=N(id); if(!n||n.name===name) return; (n.alias=n.alias||[]).push(n.name); n.name=name; };
    const cut=id=>{ const n=N(id), p=n&&N(n.parent); if(p) p.kids=p.kids.filter(k=>k!==id); };
    const move=(id,to)=>{ const n=N(id); if(!n||!N(to)) return; cut(id); n.parent=to; N(to).kids.push(id); };
    const add=(parent,name,lv,impl)=>{ const id=parent+'/'+name; if(!N(parent)||N(id)) return id; NODES[id]={id,name,lv,kids:[],parent,items:[]}; N(parent).kids.push(id); if(impl) IMPL[id]=impl; return id; };
    /* 同じ画面を開くだけの項目は1つに（消す側の予定と名前は、残す側へ） */
    const join=(keep,gone,name)=>{ const k=N(keep); if(!k) return; if(name) rename(keep,name); for(const g of gone){ const n=N(g); if(!n) continue; k.items=(k.items||[]).concat(n.items||[]); (k.alias=k.alias||[]).push(n.name); cut(g); } };
    const me='私と家族/プライベート', fm='私と家族/家族のプロフィール';
    rename(me,'自分のこと'); rename(fm,'家族のこと'); rename(fm+'/家族のプロフィール','家族の名簿');
    const hk=add('私と家族','大切な控え','b');
    rename(me+'/大切な書類と期限','カード・書類と期限'); move(me+'/大切な書類と期限',hk); move(me+'/財布紛失時など',hk); add(hk,'緊急時カード','y','me'); move(me+'/パスワード金庫',hk);
    move(fm+'/美容・おしゃれ',me);
    const sm='生活管理/住まい管理';
    move(sm+'/仏事',fm);
    if(N(sm)){ const nb=add('生活管理','乗り物と交通','b'); for(const n of ['車両管理','運転免許証','交通（定期券・ICカード）']) move(sm+'/'+n,nb); }
    const hm='健康/健康管理'; add(hm,'お薬','y','meds'); add(hm,'病気と予防接種の控え','y','chou/rireki');
    cut('店・利用施設/お店の帳'); rename('店・利用施設/お店の帳','食事・買い物のお店'); rename('店・利用施設/お店の帳/お店の帳','食事・買い物のお店');
    join('交友・アドレス/人物帳/登録すること',['交友・アドレス/人物帳/分け方','交友・アドレス/人物帳/人のカード'],'人の一覧と登録');
    join('店・利用施設/施設帳/すべての場所の元',['店・利用施設/施設帳/分類は2段','店・利用施設/施設帳/施設のカード'],'施設の一覧と登録');
    join('おたのしみ/推しの帳/推し活の道具',['おたのしみ/推しの帳/スポーツ','おたのしみ/推しの帳/人と作品']);
    join('生活管理/カレンダー/カレンダー',['生活管理/カレンダー/暦と色']);
    join('設定・機能/写真管理/写真管理',['設定・機能/写真管理/写真']);
    join('交友・アドレス/交流の輪/幹事帳',['交友・アドレス/交流の輪/飲み会・会食の一覧']);
    join(sm+'/家電',[sm+'/住まいと物'],'家電・家具');
    for(const id of ['ビジネス/カレンダー','ビジネス/ビジネス人物帳','ビジネス/仕事の道具/飲み会・会食','ビジネス/商談と取引先/贈答']) if(N(id)) N(id).sub='ほかと同じ記録';
    rename('NEWS・知識/教養・知識/学び','勉強帳・単語帳'); rename('おたのしみ/趣味/記録帳の見本','趣味の記録帳'); rename('NEWS・知識/教養・知識/便利豆知識','便利な早見表');
    rename('健康/からだと心/定期点検','歯・目・耳の点検');
    rename('生活管理/家計管理/家計管理','家計簿');
    rename('店・利用施設/近くを探す','今いる所の近くを探す'); rename('店・利用施設/近くを探す/近くを探す','今いる所の近くを探す'); }
  if(NODES[tb]) for(const [k,n] of TOOL_LIST){ const id=tb+'/'+n; if(NODES[id]) continue; NODES[id]={id,name:n,lv:'y',kids:[],parent:tb,items:[],tool:k}; NODES[tb].kids.push(id); IMPL[id]='tools/'+k; }
})();
function redOf(id){let n=NODES[id];while(n&&n.parent)n=NODES[n.parent];return n?n.name:'';}
function emojiOf(id){const n=NODES[id];if(!n)return '❔';return (n.lv!=='r'&&BLUE_EMOJI[n.name])||RED_EMOJI[redOf(id)]||'📁';}
function implOf(id){return IMPL[id]||null;}
/* 入口はあるが、中身（アプリの中の辞典など）がまだのもの＝「準備中」と表示する */
const SOON=new Set(['NEWS・知識/辞書/辞書','NEWS・知識/辞書']);
function readyOf(id){ if(SOON.has(id)) return false; if(IMPL[id]) return true; const n=NODES[id]; return !!(n&&n.kids.some(readyOf)); }
/* 健康の入口の絵：シルバー＝お薬、ブラック＝バーベル、ほか＝走る人 */
Object.defineProperty(RED_EMOJI,'健康',{enumerable:true,get(){ const s=(typeof S!=='undefined'&&S&&S.set)||{}; return s.style==='black'?'🏋️‍♂️':s.mode==='elder'?'💊':'🏃‍♀️'; }});
function fullOf(id){ if(SOON.has(id)) return false; if(IMPL[id]) return true; const n=NODES[id]; return !!(n&&n.kids.length&&n.kids.every(fullOf)); }
/* 12/3 本人：中の一部だけ使えるときは「一部使える」 */
function badgeOf(id){ return !readyOf(id)?'<span class="badge wait">準備中</span>':fullOf(id)?'<span class="badge ok">使える</span>':'<span class="badge part">一部使える</span>'; }
function hasImpl(id){ if(IMPL[id])return true; const n=NODES[id]; return !!(n&&n.kids.some(hasImpl)); }
const STU_OFF=['ビジネス','私と家族/家族のプロフィール/子ども','生活管理/日常管理','生活管理/家計管理','生活管理/住まい管理'];
/* 12/4 本人：生理・体温などの女性の健康は、最初の登録で女性・男性を押してもらい、男性か押さなかった人には出さない（機能のオン・オフで手動で出せる。この決まりの前に登録した人は出したまま） */
const FEM_ONLY=['健康/からだと心/女性の健康'];
function isOff(id){ if(['男性','答えない','未選択'].includes((S.set.me||{}).sex)&&!(S.set.femOn)&&FEM_ONLY.some(p=>String(id)===p||String(id).startsWith(p+'/'))) return true; if(S.set.mode==='student'&&STU_OFF.some(p=>String(id)===p||String(id).startsWith(p+'/'))) return true; if(['black','ladies','white','fashion','sepia'].includes(S.set.style)&&String(id).startsWith('おたのしみ/ぶーちん劇場')) return true; return !!(S.set.off[id]&&!LOCKED.has(id)); }
/* 前は親をオフにすると中も全部オフ扱いだった。今は枠ごとにオン・オフ。前の設定は、中の枠にもオフを写して引きつぐ（1回だけ） */
/* 名前を変えた枠の覚え方を、新しい名前に直す（12/1 青枠「マイプロフィール」→「プライベート」） */
function idMigrate(){ const R=[['私と家族/マイプロフィール','私と家族/プライベート'],['私と家族/家族のプロフィール/子育て','私と家族/家族のプロフィール/子ども'],['私と家族/家族のプロフィール/学生の子','私と家族/家族のプロフィール/子ども'],['店・利用施設/お店を探す','店・利用施設/お店をネットでさがす'],['設定・機能/トップ画面の設定','設定・機能/ホーム画面の設定']]; /* 12/4 子育てと学生の子を「子ども」1つに */ const fx=id=>{ for(const [a,b] of R) if(id===a||String(id).startsWith(a+'/')) return b+String(id).slice(a.length); return id; };
  if(S.set.grid) S.set.grid=S.set.grid.map(x=>x?fx(x):x).map((x,i,a)=>x&&a.indexOf(x)<i?null:x); if(S.set.off){ const o={}; for(const k in S.set.off){ if(String(k).startsWith('私と家族/家族のプロフィール/学生の子')) continue; o[fx(k)]=S.set.off[k]; } S.set.off=o; }
  /* 12/6 本人：「トップ」→「ホーム」に統一。表のボタン（n:…）も新しい名前へ */ for(const k in S.set){ const v=S.set[k]; if(v&&Array.isArray(v.btns)) v.btns=v.btns.map(b=>String(b).startsWith('n:')?'n:'+fx(String(b).slice(2)):b); } }
function offMigrate(){ if(S.set.offV===2) return; const off=S.set.off||{}; for(const id in NODES){ let n=NODES[NODES[id].parent]; while(n){ if(off[n.id]&&!LOCKED.has(n.id)){ off[id]=true; break; } n=NODES[n.parent]; } } S.set.off=off; S.set.offV=2; }
function descOf(id){ const out=[]; const w=x=>NODES[x].kids.forEach(k=>{out.push(k);w(k);}); w(id); return out; }

/* ---- 保存 ---- */
const KEY='bootin.v1';
const EVCATS=[{id:'work',name:'仕事',color:'#2D6CDF'},{id:'home',name:'家族',color:'#E07A1F'},{id:'health',name:'健康',color:'#2E8B57'},{id:'local',name:'地域',color:'#8E5BC4'},{id:'kids',name:'子ども',color:'#D6457A'},{id:'hobby',name:'趣味',color:'#13979A'},{id:'other',name:'その他',color:'#7A7363'}];
const COLORS10=['#E0452B','#F08A00','#D9B300','#2E9B4F','#13979A','#2D6CDF','#5B4FD6','#B94FC8','#D6457A','#7A7363'];
const PLACE_BIG=['食事','買い物','医療','介護','運動','遊び・趣味','公共','寺社','業者','美容','車・交通','学び・子ども','その他'];
/* 大きなジャンル → 小見出し → 細かいジャンル（自分で足したものは S.set.genres に入る） */
const PLACE_GENRE={
 '食事':{'和食':['和食','寿司','そば・うどん','天ぷら','とんかつ','うなぎ','鍋・しゃぶしゃぶ','定食・食堂','丼もの','おでん'],
   '洋食・中華・各国':['洋食','イタリアン','フレンチ','ハンバーグ・ステーキ','カレー','中華','韓国料理','エスニック'],
   '麺・肉・粉もの':['ラーメン','焼肉','焼き鳥','ホルモン','お好み焼き・もんじゃ','餃子'],
   'お酒の店':['居酒屋','飲み屋','バー','スナック','立ち飲み','ビアガーデン'],
   '喫茶・軽食':['カフェ・喫茶店','パン屋','ケーキ・洋菓子','和菓子・甘味','ファミレス','ファストフード'],
   '持ち帰り':['弁当','惣菜','宅配・出前']},
 '買い物':{'毎日の買い物':['スーパー','コンビニ','ドラッグストア','100円ショップ','八百屋','魚屋','肉屋','酒屋','米屋','豆腐屋','業務スーパー'],
   '大きなお店':['ホームセンター','百貨店','ショッピングモール','家電量販店','ディスカウントストア'],
   '専門店':['服','靴','メガネ','本屋','文房具','花屋','家具','手芸','釣り具','スポーツ用品','おもちゃ','ペット用品','リサイクル','携帯ショップ']},
 '医療':{'診療科':['内科','小児科','歯科','眼科','耳鼻科','皮膚科','整形外科','外科','婦人科','泌尿器科','心療内科・精神科','脳神経外科'],
   '病院・薬・からだ':['総合病院','クリニック','薬局','健診センター','接骨院・整骨院','鍼灸','マッサージ','動物病院']},
 '介護':{'':['デイサービス','デイケア','ショートステイ','訪問介護','訪問看護','ケアマネ事業所','地域包括支援センター','老人ホーム','グループホーム','福祉用具']},
 '運動':{'':['ジム','プール','体育館','ヨガ','ゴルフ練習場','ゴルフ場','テニス','ボウリング','公園','グラウンド','ダンス','道場']},
 '遊び・趣味':{'':['カラオケ','映画館','温泉・銭湯','旅館・ホテル','パチンコ','ゲームセンター','釣り場','キャンプ場','美術館・博物館','動物園・水族館','遊園地','カルチャー教室']},
 '公共':{'役所・手続き':['市役所・区役所','支所','税務署','年金事務所','ハローワーク','法務局','保健所','公民館'],
   'お金・郵便':['郵便局','銀行','信用金庫・農協','ATM'],
   '安全・交通':['警察署・交番','消防署','駅','バス停'],
   '本・文化':['図書館','文化会館']},
 '寺社':{'':['寺','神社','教会','霊園・墓地','斎場']},
 '業者':{'家の工事・修理':['電気工事','水道・ガス','リフォーム','大工・工務店','植木・庭','鍵','害虫駆除'],
   '家事・片付け':['ハウスクリーニング','引っ越し','クリーニング','不用品回収','便利屋'],
   '相談・手続き':['司法書士・行政書士','税理士','保険','不動産']},
 '美容':{'':['美容室','理容室','ネイル','エステ','まつげ','脱毛','化粧品']},
 '車・交通':{'':['ガソリンスタンド','車屋・整備','車検','洗車','駐車場','レンタカー','タクシー','バイク屋','自転車屋']},
 '学び・子ども':{'':['保育園・幼稚園','学校','学童','児童館','塾','習い事']},
 'その他':{}};
function genresOf(b){ const d=PLACE_GENRE[b]||{}; const all=Object.values(d).flat(); const OLD=['カフェ','本','病院','ゴルフ','市役所','霊園','清掃','水道・電気']; const add=((S.set.genres||{})[b]||[]).filter(g=>!all.includes(g)&&!OLD.includes(g)); const o={...d}; if(add.length) o['自分で足したもの']=add; return o; }
function fresh(){
  return {v:1,
    set:{mode:'normal',font:1,kise:'bee',theme:'',grid:ROOTS.slice(0,9),gline:'r',off:{},cn:true,
      home:{addr:'',tel:'',telName:''},area:{pref:'',city:''},me:{name:'',kana:'',bday:'',blood:'',addr:'',tel:'',allergy:'',sick:'',med:'',contact:'',contactTel:'',note:''},
      wx:{name:'静岡',lat:34.98,lon:138.38},evcats:EVCATS.map(c=>({...c})),
      pcats:[{id:'c1',name:'家族',color:0},{id:'c2',name:'親せき',color:1},{id:'c3',name:'友人',color:3},{id:'c4',name:'仕事',color:5},{id:'c5',name:'ご近所',color:7},{id:'other',name:'その他',color:9}],
      minStep:15,hFrom:6,hTo:22,topCal:'from',meal:{b:'07:00',l:'12:00',d:'18:00',s:'22:00'},genres:{},started:new Date().toISOString().slice(0,10)},
    gomi:[],people:[],places:[],events:[],memos:[],meds:[],medlog:{},daymemo:{},cache:{}};
}
let S;
function load(){
  let j=null; try{ j=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){}
  S=j&&j.v?j:fresh();
  const f=fresh(); for(const k in f) if(S[k]===undefined) S[k]=f[k];
  for(const k in f.set) if(S.set[k]===undefined) S.set[k]=f.set[k];
  offMigrate(); idMigrate(); if(typeof dayMemoMigrate==="function") setTimeout(dayMemoMigrate,0);
}
let saveWarned=false;
/* 12/5 データの守り：保存先を2か所に。localStorage（約5MBまで）と、スマホの大きな保管場所（IndexedDB、bootin-data）。
   どちらかが消えたり入りきらなくても、もう一方から戻す。金庫は鍵がかかっていれば中身（S.vault）を書かない */
let DDB=null;
function ddb(){ if(DDB) return DDB; DDB=new Promise((ok,ng)=>{ try{ const r=indexedDB.open('bootin-data',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>ok(r.result); r.onerror=()=>ng(r.error); }catch(e){ ng(e); } }); DDB.catch(()=>{}); return DDB; }
async function ddbPut(k,v){ const db=await ddb(); return new Promise((ok,ng)=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').put(v,k); tx.oncomplete=()=>ok(); tx.onerror=()=>ng(tx.error); tx.onabort=()=>ng(tx.error); }); }
async function ddbGet(k){ const db=await ddb(); return new Promise((ok,ng)=>{ const r=db.transaction('kv').objectStore('kv').get(k); r.onsuccess=()=>ok(r.result); r.onerror=()=>ng(r.error); }); }
async function ddbDel(k){ const db=await ddb(); return new Promise((ok,ng)=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').delete(k); tx.oncomplete=()=>ok(); tx.onerror=()=>ng(tx.error); }); }
async function ddbKeys(){ const db=await ddb(); return new Promise((ok,ng)=>{ const r=db.transaction('kv').objectStore('kv').getAllKeys(); r.onsuccess=()=>ok(r.result||[]); r.onerror=()=>ng(r.error); }); }
function saveStr(keep){ const o={...S,_t:keep?(S._t||0):Date.now()}; if(S.vaultLock) delete o.vault; if(!keep) S._t=o._t; return JSON.stringify(o); }
let lsFull=false, idbOk=null, saveTm=null, saveLast='', SAVE_OFF=false;
function save(){ if(SAVE_OFF) return; const str=saveStr(); saveLast=str;
  try{ localStorage.setItem(KEY,str); lsFull=false; }catch(e){ lsFull=true; }
  clearTimeout(saveTm); saveTm=setTimeout(()=>{ ddbPut('main',saveLast).then(()=>{ idbOk=true; }).catch(()=>{ idbOk=false; if(lsFull&&!saveWarned){ saveWarned=true; toast('⚠️ 保存できませんでした。スマホの空き容量を確かめてください'); } }); },250);
}
/* 12/23 本人「名簿の印が外れて順番も変わった」→ 原因：BOOTINを2つのタブ（窓）で開いていると、古い方のタブが保存したときに、もう一方で付けた印を上書きして消してしまう。
   ほかのタブが新しく保存したら、こちらもすぐ読み直して、古い中身で上書きしないようにする */
window.addEventListener('storage',ev=>{ if(ev.key!==KEY||!ev.newValue) return; try{ const j=JSON.parse(ev.newValue); if(j&&j.v&&j.set&&(j._t||0)>(S._t||0)){ clearTimeout(saveTm); S=j; const f=fresh(); for(const k in f) if(S[k]===undefined) S[k]=f[k]; for(const k in f.set) if(S.set[k]===undefined) S.set[k]=f.set[k]; saveLast=ev.newValue; if(typeof render==='function'&&!document.querySelector('.sheet-bg')) render(); } }catch(e){} });
window.addEventListener('pagehide',()=>{ if(saveTm&&!SAVE_OFF){ clearTimeout(saveTm); try{ ddbPut('main',saveLast); }catch(e){} } });
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---- 小道具 ---- */
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d);};
const today=()=>ymd(new Date());
const WD='日月火水木金土';
function jpDate(s,withWd=true){const d=parseD(s);return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`+(withWd?`（${WD[d.getDay()]}）`:'');}
/* 12/13 本人：登録・削除・直す・移すなど「〜しました」は、画面の中ほどに大きく1.5秒ポンと出す。注意（〜してください等）は下の帯のまま字を大きく */
/* stay=1：大事な知らせは「OK」を押すまで残す（12/31 本人：一瞬で消えて読めない）。ほかも長さに合わせて読める時間だけ出す */
function toast(msg,stay){ const m=String(msg); const pop=(/ました[！!。]?(（[^）]*）)?$/.test(m)||/完了$/.test(m))&&!/でき(ません|なかった)|失敗/.test(m);
  document.querySelectorAll('.toast.pop').forEach(e=>e.remove());
  const t=document.createElement('div'); t.className='toast'+(pop?' pop':''); t.setAttribute('role','status');
  if(pop){ const em=/^[^\p{L}\p{N}]+/u.exec(m); const body=em?m.slice(em[0].length).trim():m; t.innerHTML=`<span class="tpe">${h(em?em[0].trim():/削除|外し|空に/.test(m)?'🗑️':'✅')}</span><span>${h(body)}</span>`; }
  else t.textContent=m;
  document.querySelectorAll('.toast.stay').forEach(e=>e.remove());
  if(stay){ t.classList.add('stay'); const b=document.createElement('button'); b.className='btn'; b.textContent='OK'; b.onclick=()=>t.remove(); t.appendChild(b); document.body.appendChild(t); return; }
  const ms=Math.min(9000,Math.max(pop?2500:3200,m.length*170)); if(pop) t.style.animationDuration=ms+'ms';
  document.body.appendChild(t); setTimeout(()=>t.remove(),ms); }
const mapUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
/* 12/12 本人：Google Earth・ゼンリンの地図も（費用ゼロ＝その場所を外の地図で開くだけ。ゼンリンの地図はYahoo!マップ＝地図データがゼンリン） */
const MAPX={earth:['🌍','Google Earth',q=>'https://earth.google.com/web/search/'+encodeURIComponent(q)],sat:['🛰️','航空写真',q=>'https://www.google.com/maps?t=k&q='+encodeURIComponent(q)],zen:['🗾','ゼンリンの地図',q=>'https://map.yahoo.co.jp/search?q='+encodeURIComponent(q)]};
/* 12/13 本人OK（A〜E）：Googleの無料の機能へつなぐ */
const GURL={find:'https://www.google.com/android/find',findIphone:'https://www.icloud.com/find',lens:'https://lens.google.com/',ctrans:'https://translate.google.com/?sl=auto&tl=ja&op=images'};
/* A：予定をGoogleカレンダーへ（BOOTINを閉じていてもスマホが知らせる） */
function gcalUrl(e){ const d=(e.date||'').replace(/-/g,''); if(!d) return '';
  let dates;
  if(e.time){ const st=d+'T'+e.time.replace(':','')+'00'; let et=e.etime; if(!et){ const [hh,mm]=e.time.split(':').map(Number); const m=hh*60+mm+60; et=String(Math.min(23,Math.floor(m/60))).padStart(2,'0')+':'+String(m>=24*60?59:m%60).padStart(2,'0'); } dates=st+'/'+d+'T'+et.replace(':','')+'00'; }
  else { const nx=new Date(e.date+'T00:00:00'); nx.setDate(nx.getDate()+1); dates=d+'/'+nx.getFullYear()+String(nx.getMonth()+1).padStart(2,'0')+String(nx.getDate()).padStart(2,'0'); }
  const det=[e.memo||'','（BOOTINから）'].filter(Boolean).join('\n');
  const BD=['SU','MO','TU','WE','TH','FR','SA'], d0=parseD(e.date);
  const rr={d:'RRULE:FREQ=DAILY',wd:'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',w:'RRULE:FREQ=WEEKLY','2w':'RRULE:FREQ=WEEKLY;INTERVAL=2',mn:'RRULE:FREQ=MONTHLY;BYDAY='+Math.ceil(d0.getDate()/7)+BD[d0.getDay()],m:'RRULE:FREQ=MONTHLY',y:'RRULE:FREQ=YEARLY'}[e.rep||''];
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.title||'予定')+'&dates='+dates+'&ctz=Asia%2FTokyo&details='+encodeURIComponent(det)+(e.place?'&location='+encodeURIComponent(e.place):'')+(rr?'&recur='+encodeURIComponent(rr):''); }
const naviUrl=q=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q);
function mapBtns(q){ if(!q) return ''; return `<a class="mini map" href="${mapUrl(q)}" target="_blank" rel="noopener">🗺️ MAP</a><a class="mini navi" href="${naviUrl(q)}" target="_blank" rel="noopener">🧭 NAVI</a>`; }
const telHref=n=>'tel:'+String(n).replace(/[^\d+]/g,'');

/* ---- 暦 ---- */
const DAY0=Date.UTC(1970,0,1);
const dnum=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-DAY0)/864e5);};
function lunar(s){
  const n=dnum(s); const M=KOYOMI.m;
  if(n<M[0][0]||n>=M[M.length-1][0]+30) return null;
  let lo=0,hi=M.length-1; while(lo<hi){const mid=(lo+hi+1)>>1; if(M[mid][0]<=n) lo=mid; else hi=mid-1;}
  return {m:M[lo][1],d:n-M[lo][0]+1,leap:!!M[lo][2]};
}
const ROKUYO=['大安','赤口','先勝','友引','先負','仏滅'];
function rokuyo(s){const l=lunar(s);return l?ROKUYO[(l.m+l.d)%6]:'';}
const SEKKI={}; for(const [n,name] of KOYOMI.t) SEKKI[n]=name;
function sekki(s){return SEKKI[dnum(s)]||'';}
function wareki(s){const d=parseD(s);const y=d.getFullYear();
  if(s>='2019-05-01'){const n=y-2018;return '令和'+(n===1?'元':n)+'年';}
  if(s>='1989-01-08'){const n=y-1988;return '平成'+(n===1?'元':n)+'年';}
  if(s>='1926-12-25'){const n=y-1925;return '昭和'+(n===1?'元':n)+'年';}
  if(s>='1912-07-30'){const n=y-1911;return '大正'+(n===1?'元':n)+'年';}
  if(s>='1868-01-25'){const n=y-1867;return '明治'+(n===1?'元':n)+'年';}
  return '';}
const HOLCACHE={};
function nthMon(y,m,n){const d=new Date(y,m-1,1);const off=(8-d.getDay())%7;return ymd(new Date(y,m-1,1+off+(n-1)*7));}
function holidaysJP(y){
  if(HOLCACHE[y]) return HOLCACHE[y];
  const H={}; const add=(m,d,n)=>{H[y+'-'+pad(m)+'-'+pad(d)]=n;};
  add(1,1,'元日'); H[nthMon(y,1,2)]='成人の日'; add(2,11,'建国記念の日'); if(y>=2020) add(2,23,'天皇誕生日');
  const sh=Math.floor(20.8431+0.242194*(y-1980)-Math.floor((y-1980)/4)); add(3,sh,'春分の日');
  add(4,29,'昭和の日'); add(5,3,'憲法記念日'); add(5,4,'みどりの日'); add(5,5,'こどもの日');
  H[nthMon(y,7,3)]='海の日'; add(8,11,'山の日'); H[nthMon(y,9,3)]='敬老の日';
  const sb=Math.floor(23.2488+0.242194*(y-1980)-Math.floor((y-1980)/4)); add(9,sb,'秋分の日');
  H[nthMon(y,10,2)]='スポーツの日'; add(11,3,'文化の日'); add(11,23,'勤労感謝の日');
  // 国民の休日（はさまれた平日）
  for(const k of Object.keys(H)){const n2=addDays(k,2);if(H[n2]){const mid=addDays(k,1);if(!H[mid]&&parseD(mid).getDay()!==0)H[mid]='国民の休日';}}
  // 振替休日
  for(const k of Object.keys(H).sort()){ if(parseD(k).getDay()===0){ let n=addDays(k,1); while(H[n]) n=addDays(n,1); H[n]='振替休日'; } }
  return HOLCACHE[y]=H;
}
const HOL_EXPLAIN={'元日':'年のはじめを祝う日。','成人の日':'大人になった人を祝い、はげます日。1月の第2月曜日。','建国記念の日':'国ができたことをしのび、国を愛する心を養う日。','天皇誕生日':'今の天皇の誕生日を祝う日。','春分の日':'自然をたたえ、生き物をいつくしむ日。昼と夜の長さがほぼ同じになる。','昭和の日':'昭和の時代をふり返り、国の将来を考える日。もとは昭和天皇の誕生日。','憲法記念日':'日本国憲法が始まった日（1947年）。','みどりの日':'自然に親しみ、その恵みに感謝する日。','こどもの日':'子どもの幸せをはかり、母に感謝する日。端午の節句。','海の日':'海の恵みに感謝し、海の国日本の繁栄を願う日。7月の第3月曜日。','山の日':'山に親しみ、山の恵みに感謝する日。','敬老の日':'お年寄りを敬い、長寿を祝う日。9月の第3月曜日。','秋分の日':'祖先を敬い、亡くなった人をしのぶ日。お彼岸の中日。','スポーツの日':'スポーツに親しみ、健康な心と体を養う日。10月の第2月曜日。','文化の日':'自由と平和を愛し、文化をすすめる日。','勤労感謝の日':'働くことを大切にし、生産を祝い、たがいに感謝する日。','振替休日':'祝日が日曜日と重なったときの代わりの休み。','国民の休日':'祝日と祝日にはさまれた平日がお休みになる日。'};
const CN_EXPLAIN={'元旦':'中国の新暦のお正月。','春節':'中国の旧正月。一番大きなお祝いで、家族が集まり、長い休みになる。','元宵節':'旧暦1月15日。灯籠を飾り、白玉だんご（湯圓）を食べる。','清明節':'お墓参りをして先祖をしのぶ日。休日になる。','労働節':'メーデー。5月1日から数日の連休になる。','端午節':'旧暦5月5日。ちまきを食べ、ドラゴンボートレースをする。休日。','七夕':'旧暦7月7日。中国の七夕（情人節とも）。','中秋節':'旧暦8月15日。月餅を食べ、家族で月を見る。休日。','重陽節':'旧暦9月9日。お年寄りを敬う日。','国慶節':'中華人民共和国ができた日。10月1日から約1週間の連休。'};
const CNCACHE={};
function festCN(y){
  if(CNCACHE[y]) return CNCACHE[y];
  const F={}; F[y+'-01-01']='元旦'; F[y+'-05-01']='労働節'; F[y+'-10-01']='国慶節';
  const L={'1-1':'春節','1-15':'元宵節','5-5':'端午節','7-7':'七夕','8-15':'中秋節','9-9':'重陽節'};
  let s=y+'-01-01'; while(s<=y+'-12-31'){ const l=lunar(s); if(l&&!l.leap&&L[l.m+'-'+l.d]) F[s]=L[l.m+'-'+l.d]; if(sekki(s)==='清明')F[s]='清明節'; s=addDays(s,1); }
  return CNCACHE[y]=F;
}
function holJP(s){return holidaysJP(+s.slice(0,4))[s]||'';}
function holCN(s){return S.set.cn?(festCN(+s.slice(0,4))[s]||''):'';}
function dayClass(s){ if(holJP(s)) return 'c-hol'; const w=parseD(s).getDay(); return w===0?'c-sun':w===6?'c-sat':''; }
function seiza(md){ // 'MM-DD'
  const [m,d]=md.split('-').map(Number); const v=m*100+d;
  const Z=[[120,'やぎ座'],[219,'みずがめ座'],[321,'うお座'],[420,'おひつじ座'],[521,'おうし座'],[622,'ふたご座'],[723,'かに座'],[823,'しし座'],[923,'おとめ座'],[1024,'てんびん座'],[1123,'さそり座'],[1222,'いて座'],[1232,'やぎ座']];
  for(const [lim,n] of Z) if(v<lim) return n; return '';}
function age(bday,on){ if(!bday||bday.startsWith('0000')) return null; const [y,m,d]=bday.split('-').map(Number); const t=parseD(on); let a=t.getFullYear()-y; if(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<d)) a--; return a; }

/* ---- 予定 ---- */
function evCat(id){return S.set.evcats.find(c=>c.id===id)||S.set.evcats[S.set.evcats.length-1];}
function occurs(e,s){
  if(s<e.date) return false;
  const r=e.rep||'';
  if(!r) return s<=(e.end||e.date);
  if(e.until&&s>e.until) return false;
  if(e.skip&&e.skip.includes(s)) return false;
  const sd=parseD(s), ed=parseD(e.date);
  if(r==='d') return true;
  if(r==='wd') return sd.getDay()>0&&sd.getDay()<6;
  if(r==='w') return sd.getDay()===ed.getDay();
  if(r==='2w') return sd.getDay()===ed.getDay()&&Math.round((sd-ed)/864e5)%14===0;
  if(r==='mn') return sd.getDay()===ed.getDay()&&Math.ceil(sd.getDate()/7)===Math.ceil(ed.getDate()/7);
  if(r==='m') return s.slice(8)===e.date.slice(8);
  if(r==='y') return s.slice(5)===e.date.slice(5);
  return false;
}
/* 12/18 本人：ホームやカレンダーに自動で出る知らせは、人によって要る・要らないが違う。種類ごとに「ホームに出す」「カレンダーに出す」を選べる。
   どちらもオフ＝1日のカードだけ。ホームの知らせを押すと、すぐ切りかえの画面（notiSheet）が出る。新しい知らせもここに足すだけ */
const NOTI=[ /* [key, 名前, カレンダーにも出るか] */
  ['gomi','🗑️ ゴミ出し',1],['med','💊 お薬の時間',0],['medlow','💊 お薬の残りが少ない',0],['rain','☔ まもなく雨',0],['laundry','👕 洗濯物の取り込み',0],
  ['backup','💾 バックアップのおすすめ',0],['star','⭐ 大事な予定',0],['cd','⏳ カウントダウン',0],['bday','🎂 誕生日・記念日',1],['kids','👶 子どもの行事・検診',1],['oshi','🌟 推しの予定',1],['book','📒 帳面の予約・次に会う日',1]];
/* 12/23 本人：ゴミ出しもカレンダーに出す・出さないを選べるように。カレンダーは今まで出していなかったので、はじめはオフ */
const NOTI_OFF0={gomi:{cal:1}};
function notiOn(k,w){ const o=(S.set.noti||{})[k]; if(o&&w in o) return o[w]!==false; return !(NOTI_OFF0[k]&&NOTI_OFF0[k][w]); }
const NOTI_KIND={bd:'bday',an:'bday'};
/* 分類の整理③（12/30）：帳面に入れた予約や次に会う日を、カレンダーと1日のカードに出す。写しは作らず、帳面を見に行くだけ（Googleへは送らない）。
   次の目安などは1日のカードの「期限の知らせ」に前から出るので、そこには重ねない（due:1） */
function bookItemsOn(s,catFilter,where){
  const out=[];
  const page=k=>'chou/'+(Object.keys(CHP).find(p=>CHP[p][3].includes(k))||'');
  const add=(cat,em,name,time,go,due)=>{ if(catFilter&&catFilter!==cat) return; if(due&&where==='day') return;
    out.push({k:'an',nk:'book',a:{name:(time?time+' ':'')+name,em,go},allday:!time,time:/^\d{1,2}:\d\d$/.test(time||'')?time.padStart(5,'0'):'',color:evCat(cat).color,yrs:null}); };
  const inCal=id=>id&&S.events.some(e=>e.id===id);
  for(const x of S.enkai||[]) if(x.date===s&&!inCal(x.evId)) add('other','🍻',x.name,x.time,'kanji/'+x.id);
  for(const x of S.b_yoyaku||[]) if(x.date===s) add('hobby','🏟️',x.name+(x.sport?'（'+x.sport+'）':''),x.time,page('yoyaku'));
  for(const x of S.b_fyotei||[]) if(x.date===s) add('home','👪',x.who+'：'+(x.where||'予定'),'',page('fyotei'));
  for(const x of S.licenses||[]) if(x.kousyu===s) add('home','🪪',(x.who||'自分')+'の免許の更新講習','','menkyo');
  for(const x of S.b_gyoji||[]) if(x.date===s&&!inCal(x.evId)) add('work','🎌',x.name,'',page('gyoji'));
  for(const x of S.todos||[]) if(x.due===s&&!x.done) add('other','✅',x.t,'','todo');
  for(const [k,f,cat,em,nm] of [['eigyo','nextd','work','📒',x=>(x.co||x.name)+'：'+(x.next||'次の予定')],['shodan','nextd','work','🤝',x=>x.to+'との約束'],['meishi','next','work','📇',x=>x.to+'と会う'],['kenshin','next','health','🦷',x=>x.kind+'の点検の目安'],['kenketsu','next','health','🩸',x=>x.kind+'の予定'],['petlog','next','home','🐶',x=>x.name+'の'+x.kind]])
    for(const x of S['b_'+k]||[]) if(x[f]===s) add(cat,em,nm(x),'',page(k),1);
  return out;
}
function itemsOn(s,catFilter,where){
  const out=[];
  for(const e of S.events){ if(occurs(e,s)&&(!catFilter||e.cat===catFilter)) out.push({k:'ev',e,allday:!e.time,unk:!e.time&&e.tmode==='unknown',time:e.time||'',color:evCat(e.cat).color}); }
  if(!catFilter||catFilter==='home'){
    for(const p of S.people){ if(p.bday&&p.bday.slice(5)===s.slice(5)){ const a=age(p.bday,s); out.push({k:'bd',p,nocard:(S.family||[]).some(f=>f.personId===p.id&&f.nocard),allday:true,time:'',color:'#D6457A',age:a}); } }
    const mb=S.set.me&&S.set.me.bday; if(/^\d{4}-\d\d-\d\d$/.test(mb||'')&&mb.slice(5)===s.slice(5)&&mb<=s) out.push({k:'an',a:{name:'あなたの誕生日',me:true},allday:true,time:'',color:'#D6457A',yrs:age(mb,s)});
    for(const f of famAll()){ const b=f.bday||''; if(!/^\d{4}-\d\d-\d\d$/.test(b)||b.slice(5)!==s.slice(5)||b>s) continue; const p=f.personId&&S.people.find(y=>y.id===f.personId); if(p&&p.bday&&p.bday.slice(5)===b.slice(5)) continue;
      out.push({k:'an',a:{name:f.name+'さんの誕生日',em:'🎂',go:'family',nocard:f.nocard,me:false,age:age(b,s)},allday:true,time:'',color:'#D6457A',yrs:null}); }
    for(const a of (S.annivs||[])){ if(a.date&&a.date.slice(5)===s.slice(5)&&a.date<=s){ const y=+s.slice(0,4)-+a.date.slice(0,4); out.push({k:'an',a,allday:true,time:'',color:'#C07A00',yrs:a.date.startsWith('0000')||y<=0?null:y}); } }
  }
  if(!catFilter||catFilter==='kids') out.push(...kidItemsOn(s).map(x=>({...x,nk:'kids'})));
  if(!catFilter||catFilter==='hobby') out.push(...oshiItemsOn(s).map(x=>({...x,nk:'oshi'})));
  if(where==='day'?dueOn('book'):notiOn('book',where||'cal')) out.push(...bookItemsOn(s,catFilter,where));
  out.sort((a,b)=>(a.allday===b.allday?0:a.allday?-1:1)||(!!a.unk-!!b.unk)||a.time.localeCompare(b.time));
  const w=where||'cal'; if(w==='day') return out;
  return out.filter(it=>{ if(it.k==='ev'||it.nk==='book') return true; const k=it.nk||NOTI_KIND[it.k]||''; return !k||notiOn(k,w); });
}
const REP_LABEL={'':'','d':'毎日','wd':'平日だけ','w':'毎週','2w':'隔週','mn':'毎月','m':'毎月','y':'毎年'};
/* 12/19 本人OK（他の予定アプリと比べて）：第n曜日・隔週・平日・毎日のくり返し */
function repLabel(e,date){ const r=e.rep||''; if(r!=='mn') return REP_LABEL[r]||''; const d=parseD(date||e.date); return '毎月第'+Math.ceil(d.getDate()/7)+'日月火水木金土'[d.getDay()]+'曜'; }
/* N21（本人 12/6 採用）：お店の定休日。s の日が休みなら true */
const plClosed=(id,s)=>{ const p=S.places.find(x=>x.id===id); return !!(p&&s&&(p.off||[]).includes(parseD(s).getDay())); };
const plOffText=p=>(p.off||[]).length?[1,2,3,4,5,6,0].filter(d=>p.off.includes(d)).map(d=>WD[d]+'曜').join('・'):'';
function placeOf(e){ if(e.placeId){const p=S.places.find(x=>x.id===e.placeId); if(p) return {name:p.name,q:p.addr||p.name,id:p.id};} return e.place?{name:e.place,q:e.place}:null; }

/* ---- 顔 ---- */
const SIL=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="var(--soft)"/><circle cx="32" cy="25" r="12" fill="var(--line)"/><path d="M10 60c2-13 11-20 22-20s20 7 22 20z" fill="var(--line)"/></svg>`;
function face(p,size){ return `<span class="face" style="width:${size}px;height:${size}px">${p&&p.photo?`<img src="${p.photo}" alt="">`:SIL}</span>`; }
function pcat(id){return S.set.pcats.find(c=>c.id===id);}

/* ---- 写真を小さくして取り込む ---- */
function readPhoto(file,max=360){
  return new Promise((res,rej)=>{
    const fr=new FileReader(); fr.onerror=rej;
    fr.onload=()=>{ const img=new Image(); img.onerror=rej; img.onload=()=>{ const r=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*r); c.height=Math.round(img.height*r); c.getContext('2d').drawImage(img,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.8)); }; img.src=fr.result; };
    fr.readAsDataURL(file);
  });
}

/* ---- 地域（都道府県・市町村）と距離 ---- */
const PREFS=['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
function prefOf(a){ a=String(a||''); for(const p of PREFS){ if(a.startsWith(p)) return p; } for(const p of PREFS){ const s=p.replace(/[都府県]$/,''); if(p!=='北海道'&&a.startsWith(s)) return p; } return ''; }
function cityOf(a){ a=String(a||''); const p=prefOf(a); if(p) a=a.slice(a.startsWith(p)?p.length:p.replace(/[都府県]$/,'').length); const m=a.match(/^(.+?郡.+?[町村]|.+?市|.+?区|.+?[町村])/); return m?m[1]:''; }
function homeArea(){ const ar=S.set.area||{}; if(ar.pref) return ar; const a=S.set.home&&S.set.home.addr; return {pref:prefOf(a),city:cityOf(a)}; }
function kmBetween(a,b,c,d){ const R=6371,r=x=>x*Math.PI/180; const x=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }
async function geocode(addr){ try{ const r=await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q='+encodeURIComponent(addr)); const j=await r.json(); if(j&&j[0]){ const [lon,lat]=j[0].geometry.coordinates; return {lat:+lat,lon:+lon}; } }catch(e){} return null; }

/* 12/4 本人：検索はアプリ中どこでも同じ形。虫眼鏡は欄の外・見本は薄く・入れたらすぐ下に結果が出る */
/* 12/7 本人：「探す・検索のボタンが見えない。しっかり近くに置いて」→ どの探す欄にも、すぐ右に「さがす」ボタン（go＝押したときの動き、ないときはキーボードを閉じて結果を見せる） */
/* 12/23 本人「入力したら『検索』を押す、という行為がないと勝手に表示されるのは困る」→ 探す欄は打っている途中では結果を変えず、「さがす」かEnterで探す（欄を空にしたときだけ元の一覧に戻す） */
document.addEventListener('input',ev=>{ const t=ev.target; if(!t||!t.matches||!t.matches('input.search')||UI._sgo||!t.value.trim()) return; ev.stopImmediatePropagation(); },true);
document.addEventListener('keydown',ev=>{ const t=ev.target; if(ev.key!=='Enter'||ev.isComposing||!t||!t.matches||!t.matches('input.search')) return; const b=t.closest('.sbrow')?.querySelector('.sgo'); if(b){ ev.preventDefault(); b.click(); } });
function searchBox(id,ph,val,hint,extra,go){ return `<div class="sbrow"><div class="sbox"><span class="sbi" aria-hidden="true">🔍</span><input class="search" id="${id}" type="search" placeholder="${ph}" value="${h(val||'')}" aria-label="${ph}" enterkeyhint="search" ${extra||''}></div><button type="button" class="btn sgo" data-i="${id}" ${go||'data-act="sgo"'}>さがす</button></div>${hint===false?'':`<p class="shint">${hint||'ことばを入れて「さがす」を押すと、すぐ下に出ます。'}</p>`}`; }
/* 12/4 本人の基本の統一事項：長い説明は画面に出さず「ℹ️ 説明を見る」を押したときだけ開く（どの画面も同じ形） */
function more(html,label){ return `<details class="more"><summary>ℹ️ ${label||'説明を見る'}</summary><div class="morebody">${html}</div></details>`; }
/* 消すときは、どこでも大きな字の確認画面（askDel：削除する／やめる）で確かめる（11/30 本人と決めた形） */
function sure(el,msg){ if(el.dataset.sure==='1'){ el.dataset.sure=''; return true; } askDel(msg||'これを<br>削除しますか？',()=>{ el.dataset.sure='1'; el.click(); }); return false; }
