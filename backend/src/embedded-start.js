// Starts the Osta API with a bundled MongoDB instance when MONGO_URI is not set.
// Used for the free demo deployment: no external database account is required.
// Demo data is re-seeded on every boot, so the site always shows content.
const path = require('path');
const fs = require('fs');

const seed = async () => {
  const User = require('./models/User');
  const Artisan = require('./models/Artisan');
  const Craft = require('./models/Craft');
  const ServiceRequest = require('./models/ServiceRequest');
  const RequestEvent = require('./models/RequestEvent');
  const { ensureDefaultCrafts } = require('./services/craftCatalog.service');

  if ((await User.countDocuments({})) > 0) return;
  await ensureDefaultCrafts();

  const artisans = [
    { name: 'أحمد عبد الرحمن', email: 'ahmed.plumbing@osta.eg', phone: '01000000101', profession: 'سباكة', years: 12, rate: 120, areas: ['مدينة نصر', 'المعادي', 'مصر الجديدة'], city: 'القاهرة - مدينة نصر', bio: 'سباك محترف خبرة 12 سنة في التسليبات وكشف التسريبات وتغيير المحابس، شغل نضيف وبضمان على التركيب.' },
    { name: 'محمود السيد', email: 'mahmoud.electric@osta.eg', phone: '01000000102', profession: 'كهرباء', years: 9, rate: 100, areas: ['الدقي', 'العجوزة', 'المهندسين'], city: 'الجيزة - الدقي', bio: 'كهربائي منازل ولوحات، بحدد العطل وأشرح السبب قبل التنفيذ، وأركب إضاءة ليد بضمان سنة.' },
    { name: 'عمرو فتحي', email: 'amr.carpentry@osta.eg', phone: '01000000103', profession: 'نجارة', years: 15, rate: 150, areas: ['التجمع الخامس', 'الرحاب', 'مدينتي'], city: 'القاهرة - التجمع الخامس', bio: 'نجار تفصيل وتركيب، متخصص في المطابخ ووحدات التخزين، معاينة مجانية ومقاسات دقيقة قبل التنفيذ.' },
    { name: 'سيد إبراهيم', email: 'sayed.painting@osta.eg', phone: '01000000104', profession: 'نقاشة ودهانات', years: 8, rate: 90, areas: ['المقطم', 'حلوان', 'شبرا'], city: 'القاهرة - المقطم', bio: 'نقاش ومعالجة شروخ ورطوبة، بستخدم دهانات أصلية وبغطي الأثاث قبل الشغل.' },
    { name: 'حسن مصطفى', email: 'hassan.hvac@osta.eg', phone: '01000000105', profession: 'تكييف', years: 7, rate: 130, areas: ['الزمالك', 'المهندسين', '6 أكتوبر'], city: 'القاهرة - الزمالك', bio: 'فني تكييفات، تركيب وصيانة وتنظيف وشحن فريون، وبعمل عقود صيانة سنوية للشركات.' },
    { name: 'كريم عبد الله', email: 'karim.tiling@osta.eg', phone: '01000000106', profession: 'سيراميك', years: 10, rate: 110, areas: ['سموحة', 'سيدي جابر', 'العجمي'], city: 'الإسكندرية - سموحة', bio: 'معلم سيراميك وبورسلين، تركيب أرضيات وحوائط بمقاسات دقيقة وتشطيب نظيف.' },
  ];

  for (const a of artisans) {
    const user = await User.create({ name: a.name, email: a.email, phone: a.phone, password: 'OstaDemo2026!', role: 'artisan', location: a.city });
    await Artisan.create({
      userId: user._id, profession: a.profession, bio: a.bio, experienceYears: a.years,
      skills: [], serviceAreas: a.areas, hourlyRate: a.rate, isVerified: true,
    });
  }

  const customer = await User.create({
    name: 'محمد السيد', email: 'customer.demo@osta.eg', phone: '01000000100',
    password: 'OstaDemo2026!', role: 'customer', location: 'مدينة نصر',
  });

  const crafts = {};
  for (const craft of await Craft.find({ isActive: true }).lean()) crafts[craft.slug] = craft._id;

  const requests = [
    { title: 'تجديد مطبخ أرو أمريكي', description: 'عايز أغير وحدات المطبخ وأعمل سطح رخامة جديد.', craft: 'carpentry', city: 'القاهرة', area: 'مدينة نصر', address: 'شارع مكرم عبيد', min: 8000, max: 12000 },
    { title: 'تركيب تكييفين سبليت', description: 'محتاج فني يركب تكييفين في الشقة ويجربهم.', craft: 'air-conditioning', city: 'القاهرة', area: 'التجمع الخامس', address: 'منطقة النرجس', min: 1500, max: 2500 },
    { title: 'صيانة سباكة ومحابس الحمام', description: 'فيه تسريب مياه وعايز أغير محابس الحمام.', craft: 'plumbing', city: 'القاهرة', area: 'المعادي', address: 'شارع اللاسلكي', min: 500, max: 1000 },
    { title: 'دهان شقة غرفتين', description: 'عايز دهان كامل لشقة غرفتين مع معالجة شروخ بسيطة في الحوائط.', craft: 'painting', city: 'الجيزة', area: 'الدقي', address: 'شارع محيي الدين أبو العز', min: 4500, max: 6500 },
    { title: 'تغيير مفاتيح وكشافات', description: 'محتاج كهربائي يغير مفاتيح الكهرباء ويركب كشافين في البلكونة.', craft: 'electricity', city: 'القاهرة', area: 'مصر الجديدة', address: 'شارع بغداد', min: 700, max: 1400 },
    { title: 'تركيب سيراميك الحمام', description: 'عايز فك السيراميك القديم وتركيب سيراميك جديد للحمام.', craft: 'tiling', city: 'القاهرة', area: 'حلوان', address: 'شارع مصطفى صفوت', min: 3000, max: 5000 },
    { title: 'إصلاح باب حديد البلكونة', description: 'باب البلكونة لا يغلق جيدا ويحتاج إلى لحام وضبط المفصلات.', craft: 'metalwork', city: 'الإسكندرية', area: 'سموحة', address: 'شارع فوزي معاذ', min: 900, max: 1800 },
    { title: 'صيانة غسالة أوتوماتيك', description: 'الغسالة لا تصرف المياه وتصدر صوتا عاليا أثناء العصر.', craft: 'appliance-repair', city: 'القاهرة', area: 'شبرا', address: 'شارع الترعة البولاقية', min: 400, max: 900 },
    { title: 'تركيب وحدة مطبخ علوية', description: 'محتاج نجار يركب وحدة تخزين علوية ويثبتها في الحائط.', craft: 'carpentry', city: 'القاهرة', area: 'الرحاب', address: 'بوابة 6، عمارة 18', min: 600, max: 1200 },
    { title: 'تركيب إضاءة ليد للمكتب', description: 'عايز تركيب أربع وحدات إضاءة ليد وتنظيم الأسلاك في المكتب.', craft: 'electricity', city: 'القاهرة', area: 'المقطم', address: 'الهضبة الوسطى، شارع 9', min: 1000, max: 1800 },
  ];

  const created = await ServiceRequest.insertMany(requests.map((r, index) => ({
    customerId: customer._id,
    title: r.title,
    description: r.description,
    craftId: crafts[r.craft],
    location: { city: r.city, area: r.area, address: r.address },
    preferredDate: new Date(Date.now() + (index + 2) * 86400000),
    preferredTime: '10:00',
    budget: { min: r.min, max: r.max, currency: 'EGP' },
    receiveMode: 'OFFERS',
    status: 'PUBLISHED',
    publishedAt: new Date(),
  })));

  await RequestEvent.insertMany(created.flatMap((request) => ([
    { requestId: request._id, actorId: customer._id, type: 'REQUEST_CREATED' },
    { requestId: request._id, actorId: customer._id, type: 'REQUEST_PUBLISHED' },
  ])));

  console.log('Demo data ready: ' + artisans.length + ' artisans, ' + created.length + ' published requests.');
};

const start = async () => {
  if (!process.env.MONGO_URI) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const dbPath = process.env.EMBEDDED_DB_PATH || path.join(__dirname, '../../.data/mongo');
    fs.mkdirSync(dbPath, { recursive: true });
    const mongo = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: 'wiredTiger' },
    });
    process.env.MONGO_URI = mongo.getUri('marketplace');
    console.log('Embedded MongoDB started.');
  }

  const mongoose = require('mongoose');
  mongoose.connection.once('open', () => {
    seed().catch((error) => console.error('Demo seed failed:', error.message));
  });

  require('./server');
};

start().catch((error) => {
  console.error('Failed to start embedded stack:', error.message);
  process.exit(1);
});
