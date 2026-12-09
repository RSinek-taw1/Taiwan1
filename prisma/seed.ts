import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Taiwan+1 database with timing, coordinates, and sample squads...");

  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: "demo.taipei@taiwanplus1.tw" },
      update: {},
      create: {
        email: "demo.taipei@taiwanplus1.tw",
        provider: "demo",
        providerAccountId: "demo-1",
        name: "小宇",
        displayName: "大安羽球小宇",
        isAnonymous: false,
        anonymousCode: "2048",
        avatarColor: "from-orange-400 to-rose-500",
        bio: "下班喜歡流流汗、找間安靜咖啡廳看書，也愛揪人吃拉麵！輕鬆相處沒壓力～",
        city: "台北市",
        interests: "羽球,慢跑,咖啡廳,拉麵",
      },
    }),
    prisma.user.upsert({
      where: { email: "demo.taichung@taiwanplus1.tw" },
      update: {},
      create: {
        email: "demo.taichung@taiwanplus1.tw",
        provider: "demo",
        providerAccountId: "demo-2",
        name: "Mina",
        displayName: "台中咖啡探店 Mina",
        isAnonymous: false,
        anonymousCode: "5182",
        avatarColor: "from-emerald-400 to-teal-500",
        bio: "週末常在勤美、審計新村附近出沒，想找人一起讀書、喝手沖或爬大坑步道。",
        city: "台中市",
        interests: "咖啡,讀書,爬山,攝影",
      },
    }),
    prisma.user.upsert({
      where: { email: "demo.kaohsiung@taiwanplus1.tw" },
      update: {},
      create: {
        email: "demo.kaohsiung@taiwanplus1.tw",
        provider: "demo",
        providerAccountId: "demo-3",
        name: "阿傑",
        displayName: "夜貓遊戲團阿傑",
        isAnonymous: true,
        anonymousCode: "8821",
        avatarColor: "from-violet-400 to-fuchsia-500",
        bio: "晚上 9 點後常在線上打 ARAM、魔物獵人，或是開語音一起看球賽直播！",
        city: "高雄市",
        interests: "線上遊戲,看直播,宵夜",
      },
    }),
  ]);

  const [yu, mina, jay] = users;

  // Clear old posts to re-seed cleanly with new fields
  await prisma.squadPost.deleteMany({});

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  const postsData = [
    {
      authorId: yu.id,
      title: "今晚大安運動中心羽球歡樂場，缺 2 位新手友善！",
      category: "indoor_ball",
      isOnline: false,
      city: "台北市",
      district: "大安區",
      locationDetail: "大安運動中心 3 樓羽球場（第 4 面）",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%A4%A7%E5%AE%89%E9%81%8B%E5%8B%95%E4%B8%AD%E5%BF%83",
      latitude: 25.0211,
      longitude: 121.5463,
      recruitEndTime: hoursFromNow(2),
      startTime: hoursFromNow(3),
      durationMinutes: 120,
      timeFlexibility: "準時集合",
      description:
        "已經訂好 2 小時場地！程度初階到中下都歡迎，主要想流汗認識新朋友，場地費與球費現場平分（約 $150/人）。打完不想續攤也沒關係，各自回家～",
      maxMembers: 4,
      authorAnonymous: false,
    },
    {
      authorId: yu.id,
      title: "元旦總統府升旗典禮！一起熱血跨完年迎新年曙光 🇹🇼",
      category: "event",
      isOnline: false,
      city: "台北市",
      district: "中正區",
      locationDetail: "捷運台大醫院站 1 號出口集合",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E7%B8%BD%E7%B5%B1%E5%BA%9C%E5%8D%87%E6%97%97",
      latitude: 25.0402,
      longitude: 121.5119,
      recruitEndTime: new Date("2026-12-31T23:00:00+08:00"),
      startTime: new Date("2027-01-01T06:00:00+08:00"),
      durationMinutes: 120,
      timeFlexibility: "準時集合",
      description:
        "即日起徵求至 12/31 23:00！1/1 早上 06:00 集合，預計 2 個小時一起參加元旦升旗典禮，結束後想一起喝熱豆漿也歡迎，沒有人應該一個人過新年！",
      maxMembers: 8,
      authorAnonymous: false,
    },
    {
      authorId: mina.id,
      title: "明天下午勤美旁安靜咖啡廳，一起帶筆電讀書/工作 3 小時",
      category: "reading",
      isOnline: false,
      city: "台中市",
      district: "西區",
      locationDetail: "勤美誠品綠園道旁獨立咖啡廳",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%8B%A4%E7%BE%8E%E8%AA%A0%E5%93%81%E7%B6%A0%E5%9C%92%E9%81%93",
      latitude: 24.1511,
      longitude: 120.6639,
      recruitEndTime: hoursFromNow(16),
      startTime: hoursFromNow(20),
      durationMinutes: 180,
      timeFlexibility: "前後 30 分鐘可協調",
      description:
        "自己在家容易滑手機分心，想找 2-3 位夥伴一起去咖啡廳各自專心讀書或趕進度！可以完全不聊天，休息時間再小聊一下就好，社恐友善。",
      maxMembers: 4,
      authorAnonymous: false,
    },
    {
      authorId: jay.id,
      title: "今晚線上開語音一起看棒球直播＋聊天，不當邊緣人",
      category: "streaming",
      isOnline: true,
      city: "線上",
      district: "線上組隊",
      locationDetail: "App 內建聊天室同步開聊（也可自選 Discord 語音）",
      googleMapsUrl: "",
      latitude: null,
      longitude: null,
      recruitEndTime: hoursFromNow(1.5),
      startTime: hoursFromNow(2),
      durationMinutes: 150,
      timeFlexibility: "隨時可約、彈性配合",
      description:
        "一個人看轉播好無聊，想找幾個同好一起邊看比賽邊吐槽！只打字不開麥也可以，隨時加入隨時離開。",
      maxMembers: 8,
      authorAnonymous: true,
    },
    {
      authorId: yu.id,
      title: "週末早上象山輕鬆爬山看台北 101，下山一起吃早餐",
      category: "outdoor_hiking",
      isOnline: false,
      city: "台北市",
      district: "信義區",
      locationDetail: "捷運象山站 2 號出口集合",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E6%8D%B7%E9%81%8B%E8%B1%A1%E5%B1%B1%E7%AB%99",
      latitude: 25.0328,
      longitude: 121.5696,
      recruitEndTime: hoursFromNow(36),
      startTime: hoursFromNow(42),
      durationMinutes: 120,
      timeFlexibility: "準時集合",
      description:
        "步調很慢，大概走 1.5 小時拍照吹風。一個人爬山有點無聊，找 3 位夥伴邊走邊聊，下山去吃附近豆漿店，吃完就解散！",
      maxMembers: 4,
      authorAnonymous: false,
    },
    {
      authorId: mina.id,
      title: "台南中西區巷弄人氣拉麵探店，想多點幾道小菜一起分食",
      category: "dining",
      isOnline: false,
      city: "台南市",
      district: "中西區",
      locationDetail: "國華街附近拉麵名店（店門口集合）",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E5%8F%B0%E5%8D%97%E5%9C%8B%E8%8F%AF%E8%A1%97",
      latitude: 22.9932,
      longitude: 120.1972,
      recruitEndTime: hoursFromNow(24),
      startTime: hoursFromNow(28),
      durationMinutes: 90,
      timeFlexibility: "前後 30 分鐘可協調",
      description:
        "這間店一個人吃沒辦法點唐揚雞跟煎餃，想找 1-2 位愛吃拉麵的夥伴一起排隊分食！各付各的 AA 制。",
      maxMembers: 3,
      authorAnonymous: false,
    },
    {
      authorId: jay.id,
      title: "線上揪人打英雄聯盟 ARAM 歡樂場，輸贏不嘴砲！",
      category: "gaming",
      isOnline: true,
      city: "線上",
      district: "線上組隊",
      locationDetail: "台服英雄聯盟（+1 後在團內聊天室交換 ID）",
      googleMapsUrl: "",
      latitude: null,
      longitude: null,
      recruitEndTime: hoursFromNow(1),
      startTime: hoursFromNow(1.5),
      durationMinutes: 60,
      timeFlexibility: "隨時可約、彈性配合",
      description:
        "下班想放鬆玩個 2~3 場 ARAM，不壓力、不氣氛，只求大家開心玩。缺 3 位，新手老手都可以！",
      maxMembers: 5,
      authorAnonymous: false,
    },
    {
      authorId: yu.id,
      title: "高雄愛河畔輕鬆慢跑 5K，配速 6:30~7:00 邊跑邊聊",
      category: "indoor_sport",
      isOnline: false,
      city: "高雄市",
      district: "鹽埕區",
      locationDetail: "高雄流行音樂中心海風廣場集合",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E9%AB%98%E9%9B%84%E6%B5%81%E8%A1%8C%E9%9F%B3%E6%A8%82%E4%B8%AD%E5%BF%83",
      latitude: 22.6186,
      longitude: 120.2873,
      recruitEndTime: hoursFromNow(14),
      startTime: hoursFromNow(18),
      durationMinutes: 60,
      timeFlexibility: "前後 30 分鐘可協調",
      description:
        "吹著海風慢慢跑，主要是養成運動習慣，跑完可以一起在超商買瓶水拉筋聊個天。",
      maxMembers: 6,
      authorAnonymous: false,
    },
    {
      authorId: mina.id,
      title: "花蓮七星潭看海發呆喝咖啡，短暫放空 1 小時",
      category: "coffee",
      isOnline: false,
      city: "花蓮縣",
      district: "新城鄉",
      locationDetail: "七星潭風景區海岸咖啡車旁",
      googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=%E8%8A%B1%E8%93%AE%E4%B8%83%E6%98%9F%E6%BD%AD",
      latitude: 24.0277,
      longitude: 121.6292,
      recruitEndTime: hoursFromNow(10),
      startTime: hoursFromNow(12),
      durationMinutes: 60,
      timeFlexibility: "前後 30 分鐘可協調",
      description:
        "天氣不錯想看海吹風，找也在花蓮的夥伴一起買杯咖啡坐著聽海浪聲，聊不聊都隨意！",
      maxMembers: 3,
      authorAnonymous: false,
    },
  ];

  for (const data of postsData) {
    const post = await prisma.squadPost.create({
      data,
    });
    await prisma.squadMember.create({
      data: {
        postId: post.id,
        userId: data.authorId,
        status: "APPROVED",
        note: "主揪本人",
      },
    });
    await prisma.squadMessage.create({
      data: {
        postId: post.id,
        senderId: data.authorId,
        content:
          "歡迎大家 +1 加入！有任何問題都可以直接在團內聊天室說，不用先加私人 LINE 也沒關係喔～",
      },
    });
    // Add a couple initial likes so cards feel alive
    await prisma.postReaction.create({
      data: {
        postId: post.id,
        userId: data.authorId,
        actorKey: `user:${data.authorId}`,
        type: "LIKE",
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
