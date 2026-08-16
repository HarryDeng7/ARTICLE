/**
 * 读者配置
 * ============================================
 * 在这里添加你的读者，每人看到的是发给他自己的文章：
 *
 * {
 *   id:    唯一标识（字母或单词，不要有空格）
 *   name:  读者看到的名字
 *   color: 头像圆点的颜色（任意 CSS 颜色）
 * }
 *
 * 文章数据里用 audience 指定谁能看：
 *   audience: "user-a"              → 只有 user-a 能看到
 *   audience: ["user-a", "user-b"]  → user-a 和 user-b 都能看到
 *   不写 audience                   → 所有人都能看到
 * ============================================
 */

window.USERS = [
  { id: "user-a", name: "用户A", color: "#38bdf8" },
  { id: "user-b", name: "用户B", color: "#34d399" }
];
