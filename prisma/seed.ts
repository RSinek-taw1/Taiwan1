import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Taiwan+1 database...");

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

  // Check if posts already exist
  const existingCount = await prisma.squadPost.count();
  if (existingCount > 0) {
    console.log("Seed posts already exist, skipping.");
    return;
  }

  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  const postsData = [
    {
      authorId: yu.id,
      title: "今晚大安運動中心羽球歡樂場，缺 2 位新手友善！",
      category: "badminton",
      isOnline: false,
      city: "台北市",
      district: "大安區",
      locationDetail: "大安運動中心 3 樓羽球場（第 4 面）",
      startTime: hoursFromNow(5),
      timeFlexibility: "準時集合",
      description: "已經訂好 2 小時場地！程度初階到中下都歡迎，主要想流汗認識新朋友，場地費與球費現場平分（約 $150/人）。打完不想續攤也沒關係，各自回家～",
      maxMembers: 4,
      authorAnonymous: false,
    },
    {
      authorId: mina.id,
      title: "明天下午勤美旁安靜咖啡廳，一起帶筆電讀書/工作 3 小時",
      category: "study",
      isOnline: false,
      city: "台中市",
      district: "西區",
      locationDetail: "勤美誠品綠園道旁獨立咖啡廳（成團後聊天室給店名）",
      startTime: hoursFromNow(20),
      timeFlexibility: "前後 30 分鐘可協調",
      description: "自己在家容易滑手機分心，想找 2-3 位夥伴一起去咖啡廳各自專心讀書或趕進度！可以完全不聊天，休息時間再小聊一下就好，社恐友善。",
      maxMembers: 4,
      authorAnonymous: false,
    },
    {
      authorId: jay.id,
      title: "今晚 10 點線上開語音一起看棒球直播＋聊天，不當邊緣人",
      category: "streaming",
      isOnline: true,
      city: "線上",
      district: "不限地區",
      locationDetail: "App 內建聊天室同步開聊（也可自選 Discord 語音）",
      startTime: hoursFromNow(3),
      timeFlexibility: "隨時可約、彈性配合",
      description: "一個人看轉播好無聊，想找幾個同好一起邊看比賽邊吐槽！只打字不開麥也可以，隨時加入隨時離開。",
      maxMembers: 8,
      authorAnonymous: true,
    },
    {
      authorId: yu.id,
      title: "週末早上象山輕鬆爬山看台北 101，下山一起吃早餐",
      category: "hiking",
      isOnline: false,
      city: "台北市",
      district: "信義區",
      locationDetail: "捷運象山站 2 號出口集合",
      startTime: hoursFromNow(42),
      timeFlexibility: "準時集合",
      description: "步調很慢，大概走 1.5 小時拍照吹風。一個人爬山有點無聊，找 3 位夥伴邊走邊聊，下山去吃附近豆漿店，吃完就解散！",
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
      startTime: hoursFromNow(28),
      timeFlexibility: "前後 30 分鐘可協調",
      description: "這間店一個人吃沒辦法點唐揚雞跟煎餃，想找 1-2 位愛吃拉麵的夥伴一起排隊分食！各付各的 AA 制。",
      maxMembers: 3,
      authorAnonymous: false,
    },
    {
      authorId: jay.id,
      title: "線上揪人打英雄聯盟 ARAM 歡樂場，輸贏不嘴砲！",
      category: "gaming",
      isOnline: true,
      city: "線上",
      district: "不限地區",
      locationDetail: "台服英雄聯盟（+1 後在團內聊天室交換 ID）",
      startTime: hoursFromNow(2),
      timeFlexibility: "隨時可約、彈性配合",
      description: "下班想放鬆玩個 2~3 場 ARAM，不壓力、不氣氛，只求大家開心玩。缺 3 位，新手老手都可以！",
      maxMembers: 5,
      authorAnonymous: false,
    },
    {
      authorId: yu.id,
      title: "高雄愛河畔輕鬆慢跑 5K，配速 6:30~7:00 邊跑邊聊",
      category: "running",
      isOnline: false,
      city: "高雄市",
      district: "鹽埕區",
      locationDetail: "高雄流行音樂中心海風廣場集合",
      startTime: hoursFromNow(18),
      timeFlexibility: "前後 30 分鐘可協調",
      description: "吹著海風慢慢跑，主要是養成運動習慣，跑完可以一起在超商買瓶水拉筋聊個天。",
      maxMembers: 6,
      authorAnonymous: false,
    },
  ];

  for (const data of postsData) {
    const post = await prisma.squadPost.create({
      data,
    });
    // Host is automatically a member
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
        content: "歡迎大家 +1 加入！有任何問題都可以直接在團內聊天室說，不用先加私人 LINE 也沒關係喔～",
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
