// Public package catalog. price = USD cents (global), priceKrw = KRW (Korea, PayApp). No question-level checkout.
// Only two collections are sold (SOLD): compatibility (relationships) and the 2027 / life-cycle reading (future),
// plus the bundle of both (allPass). Every chapter of the other collections is free (v2/free-extras.mjs);
// their old purchases still open as before.
// Korea is priced lower on purpose (crowded domestic market); global prices are higher.
export const categories = [
  {
    "id": "love",
    "number": "01",
    "title": {
      "ko": "사랑과 운명",
      "en": "Love & destiny",
      "ja": "恋愛と運命"
    },
    "price": 1999,
    "priceKrw": 9900,
    "questions": [
      {
        "id": "soulmate",
        "title": {
          "ko": "나의 운명의 상대",
          "en": "Who is my soulmate?",
          "ja": "運命の相手"
        }
      },
      {
        "id": "attraction",
        "title": {
          "ko": "나의 연애 매력",
          "en": "My romantic appeal",
          "ja": "恋愛での魅力"
        }
      },
      {
        "id": "marriage",
        "title": {
          "ko": "나의 결혼운",
          "en": "Marriage and commitment",
          "ja": "結婚とパートナーシップ"
        }
      },
      {
        "id": "breakups",
        "title": {
          "ko": "반복되는 이별",
          "en": "Recurring breakup patterns",
          "ja": "繰り返す別れ"
        }
      },
      {
        "id": "reconnection",
        "title": {
          "ko": "재회와 새로운 인연",
          "en": "Reconnection or a new beginning",
          "ja": "復縁と新しい縁"
        }
      },
      {
        "id": "next-love",
        "title": {
          "ko": "나의 다음 연애",
          "en": "My next relationship",
          "ja": "次の恋愛"
        }
      }
    ]
  },
  {
    "id": "relationships",
    "number": "02",
    "title": {
      "ko": "궁합과 인간관계",
      "en": "Compatibility & relationships",
      "ja": "相性と人間関係"
    },
    "price": 2499,
    "priceKrw": 12900,
    "questions": [
      {
        "id": "partner",
        "title": {
          "ko": "연인 궁합",
          "en": "Partner compatibility",
          "ja": "恋人との相性"
        }
      },
      {
        "id": "couple",
        "title": {
          "ko": "결혼 궁합",
          "en": "Marriage compatibility",
          "ja": "結婚相性"
        }
      },
      {
        "id": "crush",
        "title": {
          "ko": "짝사랑 궁합",
          "en": "Crush compatibility",
          "ja": "片思いの相性"
        }
      },
      {
        "id": "friends",
        "title": {
          "ko": "친구 궁합",
          "en": "Friendship",
          "ja": "友人との相性"
        }
      },
      {
        "id": "family",
        "title": {
          "ko": "부모·자녀 궁합",
          "en": "Parent & child",
          "ja": "親子の相性"
        }
      },
      {
        "id": "business-partner",
        "title": {
          "ko": "사업 파트너 궁합",
          "en": "Business partners",
          "ja": "仕事のパートナー"
        }
      },
      {
        "id": "two-lives",
        "title": {
          "ko": "두 사람의 인생 이야기",
          "en": "Two lives together",
          "ja": "二人の人生"
        }
      }
    ]
  },
  {
    "id": "wealth",
    "number": "03",
    "title": {
      "ko": "돈과 성공",
      "en": "Money & success",
      "ja": "お金と成功"
    },
    "price": 1999,
    "priceKrw": 9900,
    "questions": [
      {
        "id": "wealth-flow",
        "title": {
          "ko": "나의 재물운",
          "en": "My money patterns",
          "ja": "金運"
        }
      },
      {
        "id": "success",
        "title": {
          "ko": "나의 성공 전성기",
          "en": "My seasons of success",
          "ja": "成功の転機"
        }
      },
      {
        "id": "entrepreneur",
        "title": {
          "ko": "창업과 사업운",
          "en": "Entrepreneurship",
          "ja": "起業と事業運"
        }
      },
      {
        "id": "saving",
        "title": {
          "ko": "돈이 모이지 않는 이유",
          "en": "Why saving feels difficult",
          "ja": "お金が貯まらない理由"
        }
      },
      {
        "id": "independence",
        "title": {
          "ko": "경제적 독립",
          "en": "Financial independence",
          "ja": "経済的自立"
        }
      }
    ]
  },
  {
    "id": "career",
    "number": "04",
    "title": {
      "ko": "직업과 진로",
      "en": "Career & purpose",
      "ja": "仕事と進路"
    },
    "price": 1999,
    "priceKrw": 9900,
    "questions": [
      {
        "id": "vocation",
        "title": {
          "ko": "나의 천직",
          "en": "Work that fits me",
          "ja": "適職"
        }
      },
      {
        "id": "job-change",
        "title": {
          "ko": "취업과 이직운",
          "en": "Career transitions",
          "ja": "就職と転職"
        }
      },
      {
        "id": "learning",
        "title": {
          "ko": "학업과 시험운",
          "en": "Learning and exams",
          "ja": "学業と試験"
        }
      },
      {
        "id": "talent",
        "title": {
          "ko": "숨겨진 재능",
          "en": "Hidden talents",
          "ja": "隠れた才能"
        }
      },
      {
        "id": "leadership",
        "title": {
          "ko": "나의 리더십",
          "en": "My leadership style",
          "ja": "リーダーシップ"
        }
      }
    ]
  },
  {
    "id": "self",
    "number": "05",
    "title": {
      "ko": "자아와 인생",
      "en": "Self & life",
      "ja": "自分と人生"
    },
    "price": 1999,
    "priceKrw": 9900,
    "questions": [
      {
        "id": "personality",
        "title": {
          "ko": "진짜 나의 모습",
          "en": "My inner self",
          "ja": "本当の自分"
        }
      },
      {
        "id": "purpose",
        "title": {
          "ko": "나의 인생 목적",
          "en": "My life's purpose",
          "ja": "人生の目的"
        }
      },
      {
        "id": "boundaries",
        "title": {
          "ko": "인간관계의 비밀",
          "en": "Social patterns and boundaries",
          "ja": "人間関係の距離感"
        }
      },
      {
        "id": "turning-points",
        "title": {
          "ko": "인생의 전환점",
          "en": "Life transitions",
          "ja": "人生の転機"
        }
      },
      {
        "id": "abroad",
        "title": {
          "ko": "해외생활과 독립",
          "en": "Living abroad and independence",
          "ja": "海外生活と自立"
        }
      },
      {
        "id": "later-life",
        "title": {
          "ko": "인생의 후반부",
          "en": "Later life",
          "ja": "人生の後半"
        }
      }
    ]
  },
  {
    "id": "future",
    "number": "06",
    "title": {
      "ko": "미래와 운세",
      "en": "Future & life cycles",
      "ja": "未来と運勢"
    },
    "price": 2499,
    "priceKrw": 9900,
    "questions": [
      {
        "id": "annual",
        "title": {
          "ko": "2027년 나의 운세",
          "en": "My 2027 reading",
          "ja": "2027年の運勢"
        }
      },
      {
        "id": "decade",
        "title": {
          "ko": "앞으로의 10년",
          "en": "My next decade",
          "ja": "これからの10年"
        }
      },
      {
        "id": "lifetime",
        "title": {
          "ko": "평생 운의 흐름",
          "en": "Lifetime cycles",
          "ja": "生涯の運の流れ"
        }
      }
    ]
  }
];
export const allPass={id:'all-access',price:3999,priceKrw:19900,title:{ko:'궁합 + 신년 밀서',en:'Compatibility + 2027 reading',ja:'相性＋2027年鑑定'}};
export const SOLD=new Set(['relationships','future']);
export const isSold=id=>id===allPass.id||SOLD.has(id);
export const soldCategories=()=>categories.filter(c=>SOLD.has(c.id));
export const locales=['ko','en','ja'];
export function findCategory(id){return categories.find(c=>c.id===id);}
export function quote(id,currency='USD'){const p=id===allPass.id?allPass:findCategory(id);if(!p)return null;return currency==='KRW'?{productId:p.id,amount:p.priceKrw,currency:'KRW'}:{productId:p.id,amount:p.price,currency:'USD'};}
export function covers(entitlements,categoryId){return Boolean(findCategory(categoryId)&&Array.isArray(entitlements)&&(entitlements.includes(categoryId)||entitlements.includes(allPass.id)));}
export function questionCategory(id){return categories.find(c=>c.questions.some(q=>q.id===id))?.id??null;}
export function checkoutDecision(entitlements,id){if(!quote(id))return 'invalid';if(id===allPass.id)return categories.every(c=>covers(entitlements,c.id))?'owned':'upgrade';return covers(entitlements,id)?'owned':'new';}

// ── Ownership and pricing for one buyer (shared by the browser and the server) ──
// A purchase is tied to the birth chart it was bought for. chartKey identifies a chart by its
// pillars, birth year and sex; it is derived data, not a secret.
export function chartKey(c){
 if(!c?.year||!c?.month||!c?.day)return null;
 const p=x=>x?x.s+'.'+x.b:'-';
 return [c.year,c.month,c.day,c.hour].map(p).join('/')+'/'+(c.meta?.birthYear??'')+'/'+(c.meta?.sex||'-');
}
export const MIN_CHECKOUT_KRW=1000;
// orders: the buyer's paid orders [{orderId, product, amount, currency, aKey, bKey}].
// Returns {owned, order} when this chart (pair) already has the product, otherwise the price to pay:
// the complete pass is offered as an upgrade, minus what was already paid for the same chart.
export function purchaseQuote(product,orders,aKey,bKey=null,currency='KRW',topic=null){
 const base=quote(product,currency);if(!base||!aKey)return null;
 const mine=(orders||[]).filter(o=>o.aKey===aKey);
 const covers=(o,id)=>{
  if(o.product!==allPass.id&&o.product!==id)return false;
  if(id!=='relationships')return true;
  if(topic&&bKey&&findCategory('relationships').questions.some(q=>q.id===topic)){
   const assigned=o.partners?.[topic];
   return assigned?assigned.key===bKey:(!o.bKey&&o.product===allPass.id)||o.bKey===bKey;
  }
  return o.product===allPass.id?(!o.bKey||!bKey||o.bKey===bKey):o.bKey===bKey;
 };
 if(product!==allPass.id){const order=mine.find(o=>covers(o,product));return order?{owned:true,order}:{owned:false,...base,fullAmount:base.amount,credit:0,creditOrders:[]};}
 const pass=mine.find(o=>o.product===allPass.id);
 if(pass)return {owned:true,order:pass};
 const paid=mine.filter(o=>o.product!==allPass.id&&SOLD.has(o.product)&&o.currency===currency);
 const ownedIds=new Set(paid.map(o=>o.product));
 const remaining=soldCategories().filter(c=>!ownedIds.has(c.id)).reduce((n,c)=>n+(currency==='KRW'?c.priceKrw:c.price),0);
 if(remaining===0)return {owned:true,order:paid[0]};
 const credit=paid.reduce((n,o)=>n+o.amount,0),floor=currency==='KRW'?MIN_CHECKOUT_KRW:100;
 const amount=Math.max(floor,Math.min(base.amount-credit,remaining));
 return {owned:false,productId:product,currency,amount,fullAmount:base.amount,credit:base.amount-amount,creditOrders:paid.map(o=>o.orderId)};
}
// One correction of the birth details is allowed within 24 hours of payment, for the same person:
// the birth year may move by at most one (solar/lunar or typing slips), the product stays the same.
export const CORRECTION_HOURS=24;
export function correctionAllowed(order,chart){
 if(!order?.correctable||!chart?.meta)return false;
 const y=chart.meta.birthYear;
 return Number.isInteger(y)&&Number.isInteger(order.birthYear)&&Math.abs(y-order.birthYear)<=1;
}
