export const culture = {
  hero: { title: '从一扇窗，看懂一张中国剪纸', image: '/media/hero.webp', label: 'AI 生成示意' },
  uses: [
    { title: '窗花', text: '贴在窗上的剪纸让光穿过镂空。年节布置中，窗花是迎新的装饰之一。' },
    { title: '喜花', text: '婚庆等喜事用剪纸点缀房间或物件。花样和摆放位置与当地习俗有关。' },
    { title: '花样', text: '剪纸可以给刺绣打样，先用纸确定轮廓，再用针线把形状绣在布上。' }
  ],
  techniques: [
    { title: '折叠与展开', text: '沿中线折纸，剪出的轮廓在展开后成对出现。团花还可用多次折叠围绕中心重复。' },
    { title: '阴刻与阳刻', text: '阴刻去掉表现轮廓的线，在留下的纸面上见线。阳刻留下轮廓线，去掉邻近的部分。' },
    { title: '点彩与衬色', text: '点彩把颜色施加在剪刻之后的画面上。衬色则以有色底料衬在镂空后面。' }
  ],
  places: [
    { title: '河北蔚县', focus: '看颜色', text: '刻制后点染是蔚县剪纸常见的表现方式。颜色可以随着剪出的轮廓分布。', source: 'https://www.ihchina.cn/project_details/8074' },
    { title: '江苏扬州', focus: '看线条', text: '扬州剪纸擅长表现纤细舒展的花草线条。可以沿花瓣看曲线与疏密。', source: 'https://www.ihchina.cn/project_details/8074' },
    { title: '广东佛山', focus: '看材料', text: '佛山剪纸发展出铜衬料与铜凿等类型。纸与铜箔能呈现不同质感。', source: 'https://www.ihchina.cn/art/detail/id/20176.html' }
  ],
  timeline: [
    { year: '北朝（约公元六世纪）', category: '考古实物', title: '吐鲁番出土团花残片', text: '阿斯塔那墓地出土的团花剪纸，留下早期剪纸实物证据。对马团花等残片可用来观察围绕中心组织的纹样。', source: 'https://www.chinawriter.com.cn/n1/2019/0115/c404102-30538973.html' },
    { year: '2006', category: '国家名录', title: '剪纸进入第一批国家级名录', text: '国务院公布首批国家级非物质文化遗产名录。剪纸项目包括蔚县、扬州、广东、安塞等地方项目。', source: 'https://www.mct.gov.cn/whzx/ggtz/200606/t20060609_694679.htm' },
    { year: '2008', category: '国家名录扩展', title: '上海剪纸纳入扩展项目', text: '上海剪纸进入国家级扩展项目。其历史用途包括门笺、鞋花和刺绣花样。', source: 'https://www.ihchina.cn/project_details/20164' },
    { year: '2009', category: '国际名录', title: '中国剪纸列入联合国教科文组织名录', text: '中国剪纸列入人类非物质文化遗产代表作名录。', source: 'https://ich.unesco.org/en/RL/chinese-paper-cut-00219' },
    { year: '2021', category: '国家名录扩展', title: '梅山剪纸进入第五批国家级名录', text: '湖南梅山剪纸被列入第五批国家级非物质文化遗产代表性项目名录。', source: 'https://sdaj.hunan.gov.cn/sdaj/hxdydzjzgzb/202507/t20250707_33731732.html' }
  ],
  sources: [
    { title: '剪纸的生活用途与技法', source: 'https://www.ihchina.cn/art/detail/id/22117.html' },
    { title: '剪纸中的借音与纹样', source: 'https://www.ihchina.cn/Article/Index/detail?id=7481' },
    { title: '中国剪纸保护与传承', source: 'https://www.ihchina.cn/jianzhi.html' }
  ]
};

export const swallowsNarration = '欢迎来到剪艺小展。请先看画面左右，两只燕子围着中间的花枝展开。再看看燕翼之间的留白，镂空让原本平整的一张红纸有了层次。顺着枝条往下找，你会看到几处细细的连接，它们把分散的纹样连成一整张纸。最后回到中轴，看左右轮廓怎样彼此呼应。你也可以用同样的方法，观察下一张窗花。';

export const exhibitNarration = {
  swallows: swallowsNarration,
  window: '欢迎来看花开窗棂。先找到正中间的花心，再沿着圆形的边缘看一圈。留下的红纸组成花瓣，剪去的空处把花瓣一片片分开。请看看花瓣之间细窄的红线，它们把里外的纹样连成一张完整的窗花。把它想象成贴在窗上，光会从镂空处穿过。下次遇到窗花，你也可以先找留下的纸，再找透光的空隙。',
  branch: '欢迎来看连枝成纹。请从画面左边出发，沿着横向的枝条慢慢往右看。三组叶形依次出现，轮廓相似，方向和间距形成节奏。注意枝叶之间留下的细红条，这些连接就像小桥，把花纹留在同一张纸上。假如少剪一个空隙，图案会显得更密。假如剪断一处连接，叶形就可能分开。沿着枝条再看一遍，找出你最先看到的连接处。'
};

export const sampleExhibits = [
  ['双燕迎春', '先找画面中央的花枝，再看两侧燕子的轮廓如何呼应。', '把花枝想成中轴。两边的燕翼、燕尾和周围空隙一起维持画面的平衡。折纸剪制有助于理解为什么会出现成对的轮廓。', '沿中轴对照两只燕子的翅膀和尾部。', 'swallows', 'published'],
  ['花开窗棂', '花瓣、边框和镂空一起组成窗上的图案。', '留下的红纸可以形成花瓣，剪去的空处也能勾出花心和分隔线。光穿过空处，让纹样在窗上容易辨认。', '观察哪些洞打开了画面，哪些细条仍需要留下。', 'window', 'published'],
  ['连枝成纹', '沿一根枝条找三组叶形，再辨认哪些细纸条把它们连起来。', '叶形重复形成连续的图案。要提起一张完整的剪纸，就需要在适当位置保留细窄的连接。', '由左向右找出连接位置，并比较三组叶形。', 'branch', 'published'],
  ['课堂演示草稿', '用于验证草稿、发布和撤回。', '编辑或发布本条记录，再看移动端列表如何变化。', '切换发布状态后刷新公开列表。', null, 'draft']
];
