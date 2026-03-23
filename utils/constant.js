const STORAGE_KEYS = {
  bills: 'ACCOUNT_BOOK_BILLS',
  categories: 'ACCOUNT_BOOK_CATEGORIES',
  budgets: 'ACCOUNT_BOOK_BUDGETS',
  settings: 'ACCOUNT_BOOK_SETTINGS',
  userProfile: 'ACCOUNT_BOOK_USER_PROFILE',
  initFlag: 'ACCOUNT_BOOK_INIT_FLAG'
}

const CATEGORY_ICON_BASE = '/icons/category/category-png/'

const DEFAULT_CATEGORIES = [
  { id: 'cat_expense_dining', type: 'expense', name: '餐饮', icon: CATEGORY_ICON_BASE + 'dining.png', isDefault: true, isDeleted: false, sort: 1 },
  { id: 'cat_expense_transport', type: 'expense', name: '交通', icon: CATEGORY_ICON_BASE + 'transport.png', isDefault: true, isDeleted: false, sort: 2 },
  { id: 'cat_expense_shopping', type: 'expense', name: '购物', icon: CATEGORY_ICON_BASE + 'shopping.png', isDefault: true, isDeleted: false, sort: 3 },
  { id: 'cat_expense_entertainment', type: 'expense', name: '娱乐', icon: CATEGORY_ICON_BASE + 'entertainment.png', isDefault: true, isDeleted: false, sort: 4 },
  { id: 'cat_expense_housing', type: 'expense', name: '住房', icon: CATEGORY_ICON_BASE + 'housing.png', isDefault: true, isDeleted: false, sort: 5 },
  { id: 'cat_expense_medical', type: 'expense', name: '医疗', icon: CATEGORY_ICON_BASE + 'medical.png', isDefault: true, isDeleted: false, sort: 6 },
  { id: 'cat_expense_other', type: 'expense', name: '其他', icon: CATEGORY_ICON_BASE + 'other.png', isDefault: true, isDeleted: false, sort: 7 },
  { id: 'cat_income_salary', type: 'income', name: '工资', icon: CATEGORY_ICON_BASE + 'salary.png', isDefault: true, isDeleted: false, sort: 1 },
  { id: 'cat_income_bonus', type: 'income', name: '奖金', icon: CATEGORY_ICON_BASE + 'bonus.png', isDefault: true, isDeleted: false, sort: 2 },
  { id: 'cat_income_investment', type: 'income', name: '投资', icon: CATEGORY_ICON_BASE + 'income-invest.png', isDefault: true, isDeleted: false, sort: 3 },
  { id: 'cat_income_parttime', type: 'income', name: '兼职', icon: CATEGORY_ICON_BASE + 'parttime.png', isDefault: true, isDeleted: false, sort: 4 },
  { id: 'cat_income_other', type: 'income', name: '其他', icon: CATEGORY_ICON_BASE + 'income-other.png', isDefault: true, isDeleted: false, sort: 5 }
]

const DEFAULT_USER_PROFILE = {
  id: 'local-user-default',
  nickname: '本地用户',
  avatar: '🙂'
}

const LOCAL_AVATARS = ['🙂', '😄', '😎', '🤖', '🐱', '🐻']

module.exports = {
  STORAGE_KEYS,
  DEFAULT_CATEGORIES,
  DEFAULT_USER_PROFILE,
  LOCAL_AVATARS
}