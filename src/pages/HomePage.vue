<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ArticleItem from '../components/ArticleItem.vue'
import { useProgress } from '../composables/useProgress.js'

const router = useRouter()
const { getArticleState, initArticle } = useProgress()

const articles = ref([])
const loading = ref(true)
const loadError = ref(false)

onMounted(async () => {
  try {
    const resp = await fetch('/data/index.json')
    if (!resp.ok) throw new Error('Load failed')
    articles.value = await resp.json()
  } catch {
    loadError.value = true
  }
  loading.value = false
})

const chapters = computed(() => {
  const ch1 = articles.value.filter(a => a.chapter === 1)
  const ch2 = articles.value.filter(a => a.chapter === 2)
  return [
    { label: '第1章 · 基础篇', articles: ch1, locked: false },
    { label: '第2章 · 进阶篇', articles: ch2, locked: !isChapter1Complete.value }
  ]
})

const isChapter1Complete = computed(() => {
  const ch1Articles = articles.value.filter(a => a.chapter === 1)
  return ch1Articles.length > 0 && ch1Articles.every(a => {
    const state = getArticleState(a.id)
    return state?.readingDone
  })
})

const isAllComplete = computed(() => {
  return articles.value.length > 0 && articles.value.every(a => {
    const state = getArticleState(a.id)
    return state?.readingDone
  })
})

function isArticleUnlocked(article) {
  if (article.chapter === 1 && article.order === 1) return true
  // Find previous article
  const allSorted = [...articles.value].sort((a, b) => {
    if (a.chapter !== b.chapter) return a.chapter - b.chapter
    return a.order - b.order
  })
  const idx = allSorted.findIndex(a => a.id === article.id)
  if (idx <= 0) return true
  const prev = allSorted[idx - 1]
  const prevState = getArticleState(prev.id)
  return prevState?.readingDone || false
}

function getArticleStatus(article) {
  if (!isArticleUnlocked(article)) return null
  initArticle(article.id)
  return getArticleState(article.id)
}

function handleArticleClick(articleId, status) {
  if (status === 'waiting-type' || status === 'typing-progress') {
    router.push({ name: 'typing', params: { articleId } })
  } else if (status === 'waiting-read') {
    router.push({ name: 'reading', params: { articleId } })
  }
}
</script>

<template>
  <div class="home-page">
    <header class="home-header">
      <div>
        <h1 class="home-title">萌鼠练打字</h1>
        <p class="home-subtitle">边打字 · 边学普通话</p>
      </div>
      <button class="settings-btn" @click="router.push('/settings')">⚙️ 设置</button>
    </header>

    <div v-if="loading" class="loading">
      <div v-for="i in 6" :key="i" class="skeleton-item" />
    </div>

    <div v-else-if="loadError" class="error-area">
      <p>文章列表加载失败，请检查网络后重试</p>
      <button class="retry-btn" @click="router.go(0)">重试</button>
    </div>

    <template v-else>
      <section v-for="chapter in chapters" :key="chapter.label" class="chapter-section">
        <h2 class="chapter-title">
          📚 {{ chapter.label }}
          <span v-if="chapter.locked" class="chapter-locked">🔒</span>
        </h2>
        <div class="article-list">
          <ArticleItem
            v-for="(article, i) in chapter.articles"
            :key="article.id"
            :article="article"
            :state="getArticleStatus(article)"
            :index="i"
            @click="handleArticleClick"
          />
        </div>
      </section>

      <div v-if="isAllComplete" class="all-done">
        🎉 全部通关！高级篇即将推出
      </div>
    </template>

    <footer class="home-footer">
      💡 建议使用电脑浏览器，手机体验尚未优化
    </footer>
  </div>
</template>

<style scoped>
.home-page {
  animation: fade-in-up 0.3s var(--transition-curve);
}

.home-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
}

.home-title {
  font-size: 28px;
  font-weight: 600;
  color: var(--primary);
  line-height: 36px;
}

.home-subtitle {
  font-size: 16px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.settings-btn {
  padding: 8px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  font-size: 14px;
  transition: all 0.15s var(--transition-curve);
}

.settings-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  transform: translateY(-1px);
}

.chapter-section {
  margin-bottom: 24px;
}

.chapter-title {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chapter-locked {
  font-size: 14px;
}

.article-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-item {
  height: 64px;
  background: var(--bg-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-secondary);
  animation: pulse-warning 1.5s ease-in-out infinite;
}

.error-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-secondary);
  gap: 16px;
}

.error-area p {
  font-size: 15px;
}

.retry-btn {
  padding: 8px 20px;
  border-radius: var(--radius-md);
  background: var(--primary);
  color: #fff;
  font-size: 14px;
  transition: all 0.15s var(--transition-curve);
}

.retry-btn:hover {
  background: var(--primary-hover);
}

.all-done {
  text-align: center;
  padding: 32px;
  color: var(--success);
  font-size: 18px;
  font-weight: 500;
}

.home-footer {
  text-align: center;
  padding: 32px 0 16px;
  color: var(--text-tertiary);
  font-size: 12px;
}
</style>
