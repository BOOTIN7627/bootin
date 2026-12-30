/* ===== 🌸 女性の健康、📅 家族の予定と連絡網（設計図♠♠、12/30） ===== */
chb('cycle',{t:'🌸 生理と体調の記録',add:'記録を足す',rec:1,sum:L=>{ const d=[...new Set(L.map(x=>x.date).filter(Boolean))].sort().slice(-7); if(d.length<2) return '2回分を入れると、次の目安が出ます';
    const gap=Math.round((parseD(d[d.length-1])-parseD(d[0]))/864e5/(d.length-1)); return gap>=15&&gap<=60?'次の目安：'+jpDate(addDays(d[d.length-1],gap),false)+'ごろ（これまでの間隔 約'+gap+'日）':'間隔がまちまちのため、目安は出していません'; },
  f:[{k:'date',label:'始まった日',type:'date',req:1},chD('end','終わった日'),chS('pain','痛み',['','なし','軽い','中くらい','強い']),chS('vol','量',['','少ない','ふつう','多い']),chA('memo','体調・ひとこと')]});
chb('ninshin',{t:'🤰 妊娠中の記録',add:'記録を足す',rec:1,f:[chD('date','日にち'),chT('week','週数（例：20週）'),chT('weight','体重（kg）'),chT('bp','血圧'),chD('next','次の健診の日'),chA('memo','体調・先生の話')],due:[['next',()=>'通院の予定']]});
CHP.onna=['🌸 女性の健康','健康 › からだと心','生理と体調、妊娠中の記録を残します。次の目安は入れた日からの計算で、体調で前後します。気になる時はお医者さんに相談してください。',['cycle','ninshin']];
CHX.onna=()=>mBox();
/* 家族の予定表・連絡網（自分のスマホの中の控え。送る時はコピーしてLINEなどに貼る） */
chb('fyotei',{t:'📅 家族の予定表（だれがどこに）',add:'予定を足す',rec:1,f:[chT('who','だれが',{req:1,list:()=>famNames()}),chD('date','日にち'),chT('where','どこに・何を'),chT('back','帰る時刻'),chT('memo','ひとこと')],
  copy:x=>[x.who+'の予定',x.date&&jpDate(x.date,false),x.where,x.back&&'帰り '+x.back,x.memo].filter(Boolean).join('\n')});
chb('renmo',{t:'📞 家族の連絡網',add:'連絡先を足す',f:[chT('name','名前',{req:1,list:()=>famNames()}),chT('rel','続き柄'),chT('tel','電話',{type:'tel'}),chT('tel2','勤め先・学校の電話',{type:'tel'}),chT('memo','連絡の順番・ひとこと')]});
CHP.renrakumo=['📅 家族の予定と連絡網','私と家族 › 家族のプロフィール','家族がいつどこにいるかと、いざという時の連絡先をまとめます。このスマホの中の控えで、家族のスマホには自動で届きません。知らせたい時は「コピー」してLINEなどに貼ってください。',['fyotei','renmo']];
