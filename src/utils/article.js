const ARTICLE_FILE_MAP = {
  chapter1_1: 'chapter1_1-chun.json',
  chapter1_2: 'chapter1_2-jinan.json',
  chapter1_3: 'chapter1_3-baicaoyuan.json',
  chapter1_4: 'chapter1_4-luohuasheng.json',
  chapter2_1: 'chapter2_1-beiying.json',
  chapter2_2: 'chapter2_2-gudu.json'
}

export function articleIdToFilename(id) {
  return ARTICLE_FILE_MAP[id] || `${id}.json`
}

const LAST_ARTICLE_ID = 'chapter2_2'

export function isLastArticle(articleId) {
  return articleId === LAST_ARTICLE_ID
}
