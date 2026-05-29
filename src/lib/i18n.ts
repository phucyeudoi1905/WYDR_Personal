export type Locale = "en" | "vi";

export const translations = {
  en: {
    // Common
    welcome: "Welcome",
    logout: "Logout",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    cancel: "Cancel",
    add: "Add",
    close: "Close",
    actions: "Actions",
    
    // Navigation
    navTitle: "Routine Tracker",
    navTasks: "TASKS",
    navExpenses: "EXPENSES",
    
    // Home page
    homeTitle: "Routine Tracker",
    homeSubtitle: "Cyberpunk command center for task execution and expense tracking.",
    homeLogin: "Login",
    homeRegister: "Register",
    homeOpenDashboard: "Open Dashboard",
    
    // Dashboard
    dashboardTitle: "Dashboard",
    dashboardSubtitle: "Tactical overview for tasks and spending",
    openTasks: "Open Tasks",
    monthlyExpenses: "Monthly Expenses",
    quickLinks: "Quick Links",
    manageTasks: "Manage Tasks",
    manageExpenses: "Manage Expenses",
    
    // Auth
    loginTitle: "Terminal Login",
    loginSubtitle: "Authenticate to enter /dashboard",
    loginBtn: "Connect",
    loginNoAccount: "No account yet?",
    loginRegisterLink: "Register",
    loginCheckInbox: "Check your inbox to verify account.",
    
    registerTitle: "Register Node",
    registerSubtitle: "Create your personal manager account",
    registerBtn: "Create Account",
    registerHasAccount: "Already have an account?",
    registerLoginLink: "Login",
    
    // Placeholders
    placeholderEmail: "email@domain.com",
    placeholderPassword: "password",
    placeholderDisplayName: "display name",
    
    // Expenses
    expenseTitle: "Expense Console",
    expenseSubtitle: "Terminal form with magenta/cyan highlights.",
    logExpense: "Log Expense",
    addExpense: "Add Expense",
    saveExpense: "Save Expense",
    editExpense: "Edit Expense",
    recentEntries: "Recent Entries",
    amount: "amount",
    category: "category",
    description: "description",
    date: "date",
    selectCategory: "Select category",
    
    // Category management
    manageCategories: "Manage Categories",
    addCategory: "Add Category",
    editCategory: "Edit Category",
    categoryName: "Category name",
    categoryIcon: "Icon",
    categoryColor: "Color",
    defaultCategories: "Default Categories",
    customCategories: "Custom Categories",
    categorySettings: "Category Settings",
    noCategories: "No custom categories yet",
    
    // Amount suggestions
    amountSuggestions: "Quick amounts",
    currency: "VND",
    
    // Tasks
    taskTitle: "Task Control",
    taskSubtitle: "Kanban-style lanes with neon border.",
    createTask: "Create Task",
    addTask: "Add Task",
    saveTask: "Save Task",
    editTask: "Edit Task",
    taskPlaceholderTitle: "task title",
    taskPlaceholderDesc: "description",
    prev: "Prev",
    next: "Next",
    set: "Set",
    
    // Task statuses
    statusTodo: "todo",
    statusInProgress: "in progress",
    statusDone: "done",
    
    // Image upload
    addImage: "Add Image",
    removeImage: "Remove",
    takePhoto: "Take Photo",
    chooseFile: "Choose File",
    imagePreview: "Preview",
    receipt: "Receipt",

    // Statistics
    statistics: "Statistics",
    navStats: "STATS",
    statsTitle: "Expense Analytics",
    statsSubtitle: "Visual breakdown of your spending patterns.",
    byCategory: "By Category",
    overTime: "Over Time",
    weekly: "Weekly",
    monthly: "Monthly",
    yearly: "Yearly",
    totalSpent: "Total Spent",
    avgPerDay: "Avg / Day",
    topCategory: "Top Category",
    noData: "No data available",

    // Filter & Search
    search: "Search",
    filter: "Filter",
    filterByPriority: "By Priority",
    filterByStatus: "By Status",
    filterByDueDate: "By Due Date",
    searchExpenses: "Search expenses...",
    allPriorities: "All Priorities",
    allStatuses: "All Statuses",
    dueSoon: "Due Soon",
    overdue: "Overdue",
    noDueDate: "No Due Date",
    clearFilters: "Clear Filters",
    showingResults: "Showing results",

    // Notifications
    notifications: "Notifications",
    enableNotifications: "Enable Reminders",
    disableNotifications: "Disable Reminders",
    notifPermDenied: "Notification permission denied",
    notifEnabled: "Reminders enabled!",
    taskDueSoon: "Task due soon",
    taskOverdue: "Task overdue",
    dueTomorrow: "Due tomorrow",
    dueToday: "Due today",
    checkReminders: "Check Reminders",

    // Image compression
    compressingImage: "Compressing image...",

    // Tags
    tagPlaceholder: "Tag (e.g. work, personal)",
    filterByTag: "By Tag",
    allTags: "All Tags",
    noTag: "No Tag",

    // Tracked Graphs
    trackedGraphs: "Tracked Graphs",
    addGraph: "Add Graph",
    deleteGraph: "Delete",
    graphTag: "Tag to track",
    graphColor: "Theme color",
    maxGraphsReached: "Max 4 graphs reached",
    completionTrend: "Completion Trend",
    contributionGraph: "Contribution Graphs",
    addTrackedGraph: "Add Graph",
    selectTagToTrack: "Select Tag",
    tasksCompleted: "tasks completed",
    less: "Less",
    more: "More",
    movingTask: "Syncing...",

    // OCR Receipt Scanning
    scanReceipt: "Scan Receipt",
    scanningReceipt: "Scanning receipt...",
    aiAnalyzing: "AI is analyzing...",
    scanSuccess: "Receipt scanned!",
    scanFailed: "Scan failed. Try again.",
    retryOcr: "Retry Scan",
    confidence: "Confidence",

    // Analytics
    navAnalytics: "ANALYTICS",
    analyticsTitle: "Financial Analytics",
    analyticsSubtitle: "AI-powered spending insights and forecasting.",
    forecast: "Forecast",
    monthlyPrediction: "Monthly Prediction",
    spendingTrend: "Spending Trend",
    aiInsights: "AI Insights",
    projectedBudget: "Projected Total",
    spendingVelocity: "Spending Velocity",
    predictedOverspending: "Predicted Overspending",
    daysRemaining: "Days Remaining",
    vsLastPeriod: "vs Last Period",
    insightSpike: "Spending spike detected",
    insightTrending: "Trending up this month",
    insightOnTrack: "On track this month",

    // Footer
    footerDesign: "design by Hoàng Phúc",
    
    // Language
    language: "Language",
  },
  vi: {
    // Common
    welcome: "Chào mừng",
    logout: "Đăng xuất",
    save: "Lưu",
    delete: "Xóa",
    edit: "Sửa",
    cancel: "Hủy",
    add: "Thêm",
    close: "Đóng",
    actions: "Hành động",
    
    // Navigation
    navTitle: "Quản Lý Công Việc",
    navTasks: "NHIỆM VỤ",
    navExpenses: "CHI TIÊU",
    
    // Home page
    homeTitle: "Quản Lý Công Việc",
    homeSubtitle: "Trung tâm quản lý nhiệm vụ và chi tiêu phong cách cyberpunk.",
    homeLogin: "Đăng nhập",
    homeRegister: "Đăng ký",
    homeOpenDashboard: "Mở Bảng điều khiển",
    
    // Dashboard
    dashboardTitle: "Bảng Điều Khiển",
    dashboardSubtitle: "Tổng quan chiến thuật cho nhiệm vụ và chi tiêu",
    openTasks: "Nhiệm Vụ Còn Lại",
    monthlyExpenses: "Chi Tiêu Tháng",
    quickLinks: "Liên Kết Nhanh",
    manageTasks: "Quản Lý Nhiệm Vụ",
    manageExpenses: "Quản Lý Chi Tiêu",
    
    // Auth
    loginTitle: "Đăng Nhập",
    loginSubtitle: "Xác thực để vào bảng điều khiển",
    loginBtn: "Kết Nối",
    loginNoAccount: "Chưa có tài khoản?",
    loginRegisterLink: "Đăng ký",
    loginCheckInbox: "Kiểm tra hộp thư để xác minh tài khoản.",
    
    registerTitle: "Đăng Ký",
    registerSubtitle: "Tạo tài khoản quản lý cá nhân",
    registerBtn: "Tạo Tài Khoản",
    registerHasAccount: "Đã có tài khoản?",
    registerLoginLink: "Đăng nhập",
    
    // Placeholders
    placeholderEmail: "email@domain.com",
    placeholderPassword: "mật khẩu",
    placeholderDisplayName: "tên hiển thị",
    
    // Expenses
    expenseTitle: "Bảng Chi Tiêu",
    expenseSubtitle: "Form nhập liệu với điểm nhấn magenta/cyan.",
    logExpense: "Ghi Chi Tiêu",
    addExpense: "Thêm Chi Tiêu",
    saveExpense: "Lưu Chi Tiêu",
    editExpense: "Sửa Chi Tiêu",
    recentEntries: "Mục Gần Đây",
    amount: "số tiền",
    category: "danh mục",
    description: "mô tả",
    date: "ngày",
    selectCategory: "Chọn danh mục",
    
    // Category management
    manageCategories: "Quản Lý Danh Mục",
    addCategory: "Thêm Danh Mục",
    editCategory: "Sửa Danh Mục",
    categoryName: "Tên danh mục",
    categoryIcon: "Biểu tượng",
    categoryColor: "Màu sắc",
    defaultCategories: "Danh Mục Mặc Định",
    customCategories: "Danh Mục Tùy Chỉnh",
    categorySettings: "Cài Đặt Danh Mục",
    noCategories: "Chưa có danh mục tùy chỉnh",
    
    // Amount suggestions
    amountSuggestions: "Mệnh giá nhanh",
    currency: "VND",
    
    // Tasks
    taskTitle: "Quản Lý Nhiệm Vụ",
    taskSubtitle: "Bảng kanban với viền neon.",
    createTask: "Tạo Nhiệm Vụ",
    addTask: "Thêm Nhiệm Vụ",
    saveTask: "Lưu Nhiệm Vụ",
    editTask: "Sửa Nhiệm Vụ",
    taskPlaceholderTitle: "tiêu đề nhiệm vụ",
    taskPlaceholderDesc: "mô tả",
    prev: "Trước",
    next: "Sau",
    set: "Đặt",
    
    // Task statuses
    statusTodo: "cần làm",
    statusInProgress: "đang làm",
    statusDone: "hoàn thành",
    
    // Image upload
    addImage: "Thêm Ảnh",
    removeImage: "Xóa ảnh",
    takePhoto: "Chụp ảnh",
    chooseFile: "Chọn file",
    imagePreview: "Xem trước",
    receipt: "Hóa đơn",

    // Statistics
    statistics: "Thống Kê",
    navStats: "THỐNG KÊ",
    statsTitle: "Phân Tích Chi Tiêu",
    statsSubtitle: "Phân tích trực quan các khoản chi tiêu.",
    byCategory: "Theo Danh Mục",
    overTime: "Theo Thời Gian",
    weekly: "Tuần",
    monthly: "Tháng",
    yearly: "Năm",
    totalSpent: "Tổng Chi",
    avgPerDay: "TB / Ngày",
    topCategory: "Mục Cao Nhất",
    noData: "Chưa có dữ liệu",

    // Filter & Search
    search: "Tìm kiếm",
    filter: "Lọc",
    filterByPriority: "Theo Ưu Tiên",
    filterByStatus: "Theo Trạng Thái",
    filterByDueDate: "Theo Hạn Chót",
    searchExpenses: "Tìm kiếm chi tiêu...",
    allPriorities: "Tất Cả Ưu Tiên",
    allStatuses: "Tất Cả Trạng Thái",
    dueSoon: "Sắp Đến Hạn",
    overdue: "Quá Hạn",
    noDueDate: "Không Có Hạn",
    clearFilters: "Xóa Bộ Lọc",
    showingResults: "Đang hiển thị kết quả",

    // Notifications
    notifications: "Thông Báo",
    enableNotifications: "Bật Nhắc Nhở",
    disableNotifications: "Tắt Nhắc Nhở",
    notifPermDenied: "Đã từ chối quyền thông báo",
    notifEnabled: "Đã bật nhắc nhở!",
    taskDueSoon: "Nhiệm vụ sắp đến hạn",
    taskOverdue: "Nhiệm vụ quá hạn",
    dueTomorrow: "Đến hạn ngày mai",
    dueToday: "Đến hạn hôm nay",
    checkReminders: "Kiểm Tra Nhắc Nhở",

    // Image compression
    compressingImage: "Đang nén ảnh...",

    // Tags
    tagPlaceholder: "Tag (vd: công việc, cá nhân)",
    filterByTag: "Theo Tag",
    allTags: "Tất Cả Tag",
    noTag: "Không Có Tag",

    // Tracked Graphs
    trackedGraphs: "Biểu Đồ Theo Dõi",
    addGraph: "Thêm Biểu Đồ",
    deleteGraph: "Xóa",
    graphTag: "Tag theo dõi",
    graphColor: "Màu chủ đề",
    maxGraphsReached: "Đã đạt tối đa 4 biểu đồ",
    completionTrend: "Xu Hướng Hoàn Thành",
    contributionGraph: "Biểu Đồ Đóng Góp",
    addTrackedGraph: "Thêm Biểu Đồ",
    selectTagToTrack: "Chọn Tag Theo Dõi",
    tasksCompleted: "nhiệm vụ hoàn thành",
    less: "Ít",
    more: "Nhiều",
    movingTask: "Đang đồng bộ...",

    // OCR Receipt Scanning
    scanReceipt: "Quét Hóa Đơn",
    scanningReceipt: "Đang quét hóa đơn...",
    aiAnalyzing: "AI đang phân tích...",
    scanSuccess: "Đã quét hóa đơn!",
    scanFailed: "Quét thất bại. Thử lại.",
    retryOcr: "Quét Lại",
    confidence: "Độ tin cậy",

    // Analytics
    navAnalytics: "PHÂN TÍCH",
    analyticsTitle: "Phân Tích Tài Chính",
    analyticsSubtitle: "Phân tích chi tiêu và dự đoán bằng AI.",
    forecast: "Dự Báo",
    monthlyPrediction: "Dự Đoán Tháng",
    spendingTrend: "Xu Hướng Chi Tiêu",
    aiInsights: "Phân Tích AI",
    projectedBudget: "Tổng Dự Kiến",
    spendingVelocity: "Tốc Độ Chi Tiêu",
    predictedOverspending: "Dự Đoán Vượt Chi",
    daysRemaining: "Ngày Còn Lại",
    vsLastPeriod: "so với kỳ trước",
    insightSpike: "Phát hiện chi tiêu tăng đột biến",
    insightTrending: "Xu hướng tăng trong tháng",
    insightOnTrack: "Đang đúng kế hoạch",

    // Footer
    footerDesign: "thiết kế bởi Hoàng Phúc",
    
    // Language
    language: "Ngôn ngữ",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export function getTranslations(locale: Locale) {
  return translations[locale];
}

export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export const VND_DENOMINATIONS = [
  5_000,
  10_000,
  20_000,
  50_000,
  100_000,
  200_000,
  500_000,
  1_000_000,
  2_000_000,
  5_000_000,
  10_000_000,
] as const;
