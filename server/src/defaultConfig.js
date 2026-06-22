/** 默认培训班单页配置（首次初始化使用） */
export const defaultPageConfig = {
  pageId: 'default',
  pageTitle: '职业技能提升培训班',
  share: {
    title: '职业技能提升培训班',
    desc: '名师授课，小班教学，名额有限',
    image: '',
  },
  theme: {
    primaryColor: '#1a6fb5',
    accentColor: '#e85d04',
  },
  modules: [
    {
      type: 'hero',
      enabled: true,
      data: {
        cover: '',
        title: '职业技能提升培训班',
        subtitle: '第3期 · 火热报名中',
        tags: ['名师授课', '小班教学', '结业证书'],
      },
    },
    {
      type: 'highlights',
      enabled: true,
      data: {
        title: '课程亮点',
        items: [
          { icon: '📚', text: '系统课程体系，从入门到实战' },
          { icon: '👨‍🏫', text: '行业资深讲师一对一答疑' },
          { icon: '🎯', text: '真实项目案例，即学即用' },
          { icon: '📜', text: '结业颁发官方认证证书' },
        ],
      },
    },
    {
      type: 'outline',
      enabled: true,
      data: {
        title: '课程大纲',
        items: [
          { title: '模块一：基础理论', content: '核心概念、行业规范、工具入门' },
          { title: '模块二：实战演练', content: '案例拆解、动手实操、小组讨论' },
          { title: '模块三：项目答辩', content: '综合项目、导师点评、结业考核' },
        ],
      },
    },
    {
      type: 'teachers',
      enabled: true,
      data: {
        title: '讲师介绍',
        list: [
          {
            name: '张老师',
            title: '高级讲师 · 10年从业经验',
            avatar: '',
            bio: '曾任职于头部互联网企业，擅长将复杂理论转化为易懂的实战课程，累计培训学员 3000+ 人。',
          },
          {
            name: '李老师',
            title: '特聘专家 · 行业顾问',
            avatar: '',
            bio: '多家知名企业培训顾问，专注岗位能力提升与团队建设，授课风格生动务实。',
          },
        ],
      },
    },
    {
      type: 'schedule',
      enabled: true,
      data: {
        title: '培训安排',
        startDate: '2026-06-15',
        endDate: '2026-06-20',
        timeRange: '09:00 - 17:30',
        mode: '线下面授',
        address: '北京市朝阳区某某路 100 号 3 层培训室',
      },
    },
    {
      type: 'pricing',
      enabled: true,
      data: {
        title: '收费标准',
        price: 2980,
        originalPrice: 3980,
        unit: '元/人',
        note: '含教材、证书及午餐；早鸟价截止 2026-06-01',
      },
    },
    {
      type: 'notice',
      enabled: true,
      data: {
        title: '报名须知',
        html: '<ul><li>报名成功后，工作人员将在 1 个工作日内电话联系确认。</li><li>开课前 7 天可申请全额退款，之后不予退款。</li><li>请自备笔记本电脑，建议提前安装指定软件。</li><li>咨询微信：training_service（工作日 9:00-18:00）</li></ul>',
      },
    },
  ],
  cta: {
    text: '立即报名',
  },
};
