import bcrypt from 'bcryptjs';
import * as store from './store.js';
import { defaultPageConfig } from './defaultConfig.js';
import { defaultSiteConfig } from './defaultSiteConfig.js';

if (!store.findUserByUsername('admin')) {
  store.addUser({
    username: 'admin',
    password_hash: bcrypt.hashSync('admin123', 10),
    role: 'admin',
  });
  console.log('已创建管理员账号: admin / admin123');
}

if (!store.findUserByUsername('editor')) {
  store.addUser({
    username: 'editor',
    password_hash: bcrypt.hashSync('editor123', 10),
    role: 'editor',
  });
  console.log('已创建编辑账号: editor / editor123');
}

if (!store.getSiteConfigRow()) {
  store.saveSiteConfig(JSON.stringify(defaultSiteConfig), null);
  console.log('已初始化默认官网配置');
}

if (!store.getTrainingConfigRow()) {
  store.saveTrainingConfig(JSON.stringify(defaultPageConfig), null);
  console.log('已初始化默认培训配置');
}

console.log('种子数据完成');
