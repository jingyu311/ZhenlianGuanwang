/** 默认企业官网配置 */
export const defaultSiteConfig = {
  siteName: '某某科技有限公司',
  logo: '',
  theme: {
    primaryColor: '#1a6fb5',
    accentColor: '#e85d04',
  },
  seo: {
    title: '某某科技有限公司 - 专业培训与企业服务',
    description: '专注职业技能培训与企业服务，助力人才成长。',
    keywords: '企业培训,职业技能,专业服务',
  },
  nav: [
    { label: '首页', path: '/', enabled: true },
    { label: '关于我们', path: '/about', enabled: true },
    { label: '联系我们', path: '/contact', enabled: true },
    { label: '培训报名', path: '/training', enabled: true },
  ],
  home: {
    hero: {
      cover: '',
      title: '专业培训 · 助力成长',
      subtitle: '以实战为导向，为企业与个人提供高质量培训服务',
    },
    intro: {
      title: '公司简介',
      content:
        '我们是一家专注于职业技能提升与企业服务的机构，拥有资深讲师团队与完善的课程体系，已为众多企业与个人学员提供高质量培训。',
    },
    highlights: {
      title: '我们的优势',
      items: [
        { icon: '🎯', title: '实战导向', desc: '紧贴岗位需求，案例驱动教学' },
        { icon: '👨‍🏫', title: '资深师资', desc: '行业专家授课，一对一答疑' },
        { icon: '📜', title: '权威认证', desc: '结业颁发证书，助力职业发展' },
        { icon: '🤝', title: '贴心服务', desc: '全流程跟进，保障学习体验' },
      ],
    },
  },
  about: {
    title: '关于我们',
    intro:
      '公司成立于 20XX 年，致力于成为区域内领先的职业技能培训与服务提供商。我们坚持「学以致用、服务社会」的理念，持续为学员创造价值。',
    sections: [
      {
        title: '企业愿景',
        content: '成为最受信赖的职业教育与培训品牌，助力每一位学员实现职业突破。',
      },
      {
        title: '核心业务',
        content: '职业技能培训、企业内训定制、行业认证辅导、人才能力提升咨询。',
      },
    ],
    milestones: [
      { year: '2020', text: '公司成立，启动首批公开课程' },
      { year: '2023', text: '累计培训学员突破 5000 人' },
      { year: '2026', text: '推出新一代实战培训体系' },
    ],
  },
  contact: {
    title: '联系我们',
    address: '北京市朝阳区某某路 100 号',
    phone: '400-000-0000',
    email: 'contact@example.com',
    workTime: '工作日 9:00 - 18:00',
    note: '欢迎来电咨询或预约到访，我们将竭诚为您服务。',
  },
  footer: {
    copyright: '© 2026 某某科技有限公司 版权所有',
    icp: '',
  },
};
